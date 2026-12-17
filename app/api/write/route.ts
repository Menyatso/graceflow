import { NextResponse } from "next/server";
import { z } from "zod";
import { generateCaption } from "@/lib/ai";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const writeRequestSchema = z.object({
  brief: z.string().trim().min(1, "A writing brief is required.").max(4000),
  title: z.string().trim().min(1).max(120).optional()
}).strict();

function getUtcDayStart(): string {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString();
}

export async function POST(request: Request) {
  const supabase = createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "You must be signed in to generate a caption." }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = writeRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid writing request.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const dayStart = getUtcDayStart();
  const { count, error: usageReadError } = await supabase
    .from("generation_usage")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .gte("created_at", dayStart);

  if (usageReadError) {
    return NextResponse.json({ error: "Could not check your daily generation allowance." }, { status: 500 });
  }

  if ((count ?? 0) >= 10) {
    return NextResponse.json(
      { error: "You have reached the free limit of 10 generations today. Please try again tomorrow." },
      { status: 429 }
    );
  }

  const { data: brandKit, error: brandKitError } = await supabase
    .from("brand_kits")
    .select("ministry_name, master_prompt")
    .eq("user_id", user.id)
    .maybeSingle();

  if (brandKitError) {
    return NextResponse.json({ error: "Could not load your Brand Kit." }, { status: 500 });
  }

  let caption: string;
  try {
    caption = await generateCaption({
      brief: parsed.data.brief,
      ministryName: brandKit?.ministry_name ?? "",
      masterPrompt: brandKit?.master_prompt ?? ""
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Caption generation failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }

  const title = parsed.data.title ?? `AI Caption - ${new Date().toISOString().slice(0, 10)}`;
  const { data: project, error: projectError } = await supabase
    .from("projects")
    .insert({
      user_id: user.id,
      title,
      project_type: "writing",
      status: "active"
    })
    .select("id")
    .single();

  if (projectError || !project) {
    return NextResponse.json({ error: "Caption was generated but could not be saved as a project." }, { status: 500 });
  }

  const { data: document, error: documentError } = await supabase
    .from("documents")
    .insert({
      user_id: user.id,
      project_id: project.id,
      title,
      content: caption,
      content_type: "caption"
    })
    .select("id, title, content, created_at")
    .single();

  if (documentError || !document) {
    await supabase.from("projects").delete().eq("id", project.id).eq("user_id", user.id);
    return NextResponse.json({ error: "Caption was generated but could not be saved." }, { status: 500 });
  }

  const { error: usageInsertError } = await supabase
    .from("generation_usage")
    .insert({ user_id: user.id, generation_type: "caption" });

  if (usageInsertError) {
    await supabase.from("documents").delete().eq("id", document.id).eq("user_id", user.id);
    await supabase.from("projects").delete().eq("id", project.id).eq("user_id", user.id);
    return NextResponse.json({ error: "Could not record your generation usage. Please try again." }, { status: 500 });
  }

  return NextResponse.json(
    { project: { id: project.id, title }, document, remainingToday: Math.max(0, 9 - (count ?? 0)) },
    { status: 201 }
  );
}
