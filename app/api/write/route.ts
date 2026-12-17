import { NextResponse } from "next/server";
import { z } from "zod";
import { generateCaption } from "@/lib/ai";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const writeRequestSchema = z.object({
  brief: z.string().trim().min(1, "A writing brief is required.").max(4000),
  title: z.string().trim().min(1).max(120).optional()
}).strict();

export async function POST(request: Request) {
  const supabase = createClient();

  // 1. Authenticate first.
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json(
      { error: "You must be signed in to generate a caption." },
      { status: 401 }
    );
  }

  // 2. Validate the request before consuming quota or calling the AI provider.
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

  // 3. Consume quota exactly once, atomically, before any AI generation.
  const { data: allowed, error: quotaError } = await supabase.rpc("try_consume_generation", {
    p_user_id: user.id,
    p_type: "caption",
    p_limit: 10
  });

  if (quotaError) {
    return NextResponse.json({ error: "Quota check failed" }, { status: 500 });
  }

  if (allowed === false) {
    return NextResponse.json(
      { error: "Daily limit reached. Free tier is 10 generations per day." },
      { status: 429 }
    );
  }

  // 4. Load the user's Brand Kit only after quota has been consumed.
  const { data: brandKit, error: brandKitError } = await supabase
    .from("brand_kits")
    .select("ministry_name, master_prompt")
    .eq("user_id", user.id)
    .maybeSingle();

  if (brandKitError) {
    return NextResponse.json({ error: "Could not load your Brand Kit." }, { status: 500 });
  }

  // V1 accepts that a failed AI request still consumes one generation.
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

  // 5. Save the generated caption as a project and document.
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
    return NextResponse.json(
      { error: "Caption was generated but could not be saved as a project." },
      { status: 500 }
    );
  }

  const { error: documentError } = await supabase
    .from("documents")
    .insert({
      user_id: user.id,
      project_id: project.id,
      title,
      content: caption,
      content_type: "caption"
    });

  if (documentError) {
    await supabase.from("projects").delete().eq("id", project.id).eq("user_id", user.id);
    return NextResponse.json({ error: "Caption was generated but could not be saved." }, { status: 500 });
  }

  return NextResponse.json(
    { caption, projectId: project.id },
    { status: 201 }
  );
}
