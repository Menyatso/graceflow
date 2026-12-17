import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const [{ count }, { data: recent }, { data: brandKit }] = await Promise.all([
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("projects").select("id,title,project_type,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(3),
    supabase.from("brand_kits").select("ministry_name").eq("user_id", user.id).maybeSingle()
  ]);
  return <main className="min-h-screen bg-grace-grey px-4 py-8 sm:px-6"><div className="mx-auto max-w-3xl">
    <header className="rounded-2xl bg-grace-navy p-6 text-white"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-grace-gold">Create. Flow. Grace.</p><h1 className="mt-3 text-3xl font-bold">Your workspace</h1><p className="mt-2 break-all text-sm text-white/75">{user.email}</p>{brandKit?.ministry_name && <p className="mt-3 text-sm text-white/90">{brandKit.ministry_name}</p>}</header>
    <section className="mt-5 grid gap-4 sm:grid-cols-3"><div className="rounded-2xl bg-white p-5"><p className="text-sm text-slate-500">Saved projects</p><p className="mt-1 text-3xl font-bold text-grace-navy">{count ?? 0}</p></div><div className="rounded-2xl bg-white p-5"><p className="text-sm text-slate-500">Brand Kit</p><p className="mt-1 font-bold text-grace-navy">{brandKit ? "Set up" : "Not set up"}</p></div><div className="rounded-2xl bg-white p-5"><p className="text-sm text-slate-500">Free writing quota</p><p className="mt-1 font-bold text-grace-navy">10 captions / day</p></div></section>
    <section className="mt-6 grid gap-4 sm:grid-cols-3">
      <Link href="/brand-kit" className="rounded-2xl bg-white p-5 shadow-sm"><h2 className="font-bold">Brand Kit</h2><p className="mt-2 text-sm text-slate-600">Save your ministry name, logo, colours and master prompt.</p></Link>
      <Link href="/writer" className="rounded-2xl bg-white p-5 shadow-sm"><h2 className="font-bold">AI Writing</h2><p className="mt-2 text-sm text-slate-600">Create and save a caption from a prompt.</p></Link>
      <Link href="/library" className="rounded-2xl bg-white p-5 shadow-sm"><h2 className="font-bold">Cloud Library</h2><p className="mt-2 text-sm text-slate-600">Find your saved projects and writing.</p></Link>
    </section>
    <section className="mt-6 rounded-2xl bg-white p-6"><div className="flex items-center justify-between"><h2 className="text-lg font-bold text-grace-navy">Recent projects</h2><Link href="/library" className="text-sm font-semibold underline">View all</Link></div>{recent?.length ? <ul className="mt-4 divide-y">{recent.map(item => <li key={item.id} className="py-3"><Link href={`/library/${item.id}`} className="font-semibold text-grace-navy">{item.title}</Link><p className="mt-1 text-xs text-slate-500">{item.project_type} · {new Date(item.created_at).toLocaleString()}</p></li>)}</ul> : <p className="mt-4 text-sm text-slate-600">No projects yet. Start with AI Writing.</p>}</section>
  </div></main>;
}
