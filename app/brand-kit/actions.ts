"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/);
const schema = z.object({
  ministry_name: z.string().trim().min(1).max(100),
  navy: hex, gold: hex, white: hex, lightGrey: hex,
  master_prompt: z.string().max(2000)
});

export async function saveBrandKit(formData: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const parsed = schema.safeParse({
    ministry_name: formData.get("ministry_name"),
    navy: formData.get("navy"), gold: formData.get("gold"),
    white: formData.get("white"), lightGrey: formData.get("lightGrey"),
    master_prompt: formData.get("master_prompt") ?? ""
  });
  if (!parsed.success) redirect("/brand-kit?error=validation");

  let logoPath: string | null = null;
  const { data: current } = await supabase.from("brand_kits")
    .select("logo_path").eq("user_id", user.id).maybeSingle();
  logoPath = current?.logo_path ?? null;

  const logo = formData.get("logo");
  if (logo instanceof File && logo.size > 0) {
    const allowed = ["image/png", "image/jpeg", "image/webp"];
    if (!allowed.includes(logo.type) || logo.size > 2 * 1024 * 1024) {
      redirect("/brand-kit?error=logo");
    }
    const path = `${user.id}/logo-${Date.now()}.png`;
    const { data: signed, error: signError } = await supabase.storage
      .from("user-media").createSignedUploadUrl(path);
    if (signError || !signed) redirect("/brand-kit?error=upload");
    const { error: uploadError } = await supabase.storage
      .from("user-media").uploadToSignedUrl(path, signed.token, logo, { contentType: logo.type, upsert: true });
    if (uploadError) redirect("/brand-kit?error=upload");
    logoPath = path;
  }

  const { error } = await supabase.from("brand_kits").upsert({
    user_id: user.id,
    ministry_name: parsed.data.ministry_name,
    colors: {
      navy: parsed.data.navy, gold: parsed.data.gold,
      white: parsed.data.white, lightGrey: parsed.data.lightGrey
    },
    master_prompt: parsed.data.master_prompt,
    logo_path: logoPath
  }, { onConflict: "user_id" });
  if (error) redirect("/brand-kit?error=save");
  redirect("/brand-kit?saved=1");
}
