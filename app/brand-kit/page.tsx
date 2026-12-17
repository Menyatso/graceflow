import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { saveBrandKit } from "./actions";

type Search = { saved?: string; error?: string };

export default async function BrandKitPage({ searchParams }: { searchParams: Search }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: kit } = await supabase.from("brand_kits").select("*").eq("user_id", user.id).maybeSingle();
  const colors = (kit?.colors ?? {}) as Record<string, string>;
  let logoUrl: string | null = null;
  if (kit?.logo_path) {
    const { data } = await supabase.storage.from("user-media").createSignedUrl(kit.logo_path, 3600);
    logoUrl = data?.signedUrl ?? null;
  }
  const defaults = { navy: "#0A1A3A", gold: "#D4AF37", white: "#FFFFFF", lightGrey: "#F2F2F2" };
  return <main className="min-h-screen bg-grace-grey px-4 py-8">
    <div className="mx-auto max-w-2xl">
      <Link href="/dashboard" className="text-sm font-semibold text-grace-navy">← Dashboard</Link>
      <section className="mt-4 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-grace-gold">Create. Flow. Grace.</p>
        <h1 className="mt-2 text-3xl font-bold text-grace-navy">Brand Kit</h1>
        <p className="mt-2 text-sm text-slate-600">Save your ministry identity and writing guidance.</p>
        {searchParams.saved && <p role="status" className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-800">Brand Kit saved successfully.</p>}
        {searchParams.error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{searchParams.error === "logo" ? "Logo must be PNG, JPEG or WebP and no larger than 2MB." : "Could not save your Brand Kit. Check your inputs and try again."}</p>}
        <form action={saveBrandKit} className="mt-6 space-y-5">
          <label className="block text-sm font-semibold">Ministry name
            <input name="ministry_name" required maxLength={100} defaultValue={kit?.ministry_name ?? ""} className="mt-1 w-full rounded-xl border p-3" />
          </label>
          <fieldset><legend className="mb-2 text-sm font-semibold">Brand colours</legend>
            <div className="grid grid-cols-2 gap-4">
              {(["navy","gold","white","lightGrey"] as const).map(key => <label key={key} className="text-sm capitalize">{key === "lightGrey" ? "Light Grey" : key}
                <div className="mt-1 flex items-center gap-2"><input aria-label={key} type="color" name={key} defaultValue={colors[key] ?? defaults[key]} className="h-11 w-14 rounded border" /><input aria-label={key + " hex"} value={colors[key] ?? defaults[key]} readOnly className="min-w-0 flex-1 rounded-lg border bg-slate-50 p-2 text-xs" /></div>
              </label>)}
            </div>
          </fieldset>
          <label className="block text-sm font-semibold">Master prompt
            <textarea name="master_prompt" maxLength={2000} rows={5} defaultValue={kit?.master_prompt ?? ""} className="mt-1 w-full rounded-xl border p-3" placeholder="Describe the tone, audience and writing guidelines for your ministry." />
          </label>
          <label className="block text-sm font-semibold">Logo (PNG, JPEG or WebP; maximum 2MB)
            <input name="logo" type="file" accept="image/png,image/jpeg,image/webp" className="mt-2 block w-full text-sm" />
          </label>
          {logoUrl && <div><p className="mb-2 text-sm font-semibold">Current logo</p><img src={logoUrl} alt="Current ministry logo" className="max-h-36 max-w-48 rounded-xl border object-contain p-2" /></div>}
          <button className="w-full rounded-xl bg-grace-navy px-5 py-3 font-semibold text-white">Save Brand Kit</button>
        </form>
      </section>
    </div>
  </main>;
}
