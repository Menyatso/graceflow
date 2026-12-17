import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { WriterForm } from "@/components/writer-form";

export default async function WriterPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: kit } = await supabase.from("brand_kits").select("ministry_name").eq("user_id", user.id).maybeSingle();
  return <main className="min-h-screen bg-grace-grey px-4 py-8"><div className="mx-auto max-w-2xl"><Link href="/dashboard" className="text-sm font-semibold text-grace-navy">← Dashboard</Link><WriterForm ministryName={kit?.ministry_name ?? ""} /></div></main>;
}
