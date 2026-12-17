import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function LibraryPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: projects } = await supabase.from("projects").select("id,title,project_type,created_at,documents(content,title,created_at)").eq("user_id", user.id).order("created_at", { ascending: false });
  return <main className="min-h-screen bg-grace-grey px-4 py-8"><div className="mx-auto max-w-3xl">
    <Link href="/dashboard" className="text-sm font-semibold text-grace-navy">← Dashboard</Link>
    <section className="mt-4 rounded-3xl bg-white p-6 shadow-sm sm:p-8"><p className="text-xs font-bold uppercase tracking-widest text-grace-gold">Create. Flow. Grace.</p><h1 className="mt-2 text-3xl font-bold text-grace-navy">Cloud Library</h1>
    {!projects?.length ? <div className="mt-8 rounded-2xl bg-grace-grey p-6 text-center"><p className="font-semibold">No projects yet. Create your first caption in Writer.</p><Link href="/writer" className="mt-4 inline-block rounded-xl bg-grace-navy px-5 py-3 text-sm font-semibold text-white">Open Writer</Link></div> :
      <div className="mt-6 space-y-3">{projects.map(project => { const docs = Array.isArray(project.documents) ? project.documents : []; const doc = docs[0]; return <Link key={project.id} href={`/library/${project.id}`} className="block rounded-2xl border border-slate-200 p-4 transition hover:border-grace-gold"><div className="flex flex-wrap items-start justify-between gap-2"><h2 className="font-bold text-grace-navy">{project.title}</h2><span className="rounded-full bg-grace-grey px-3 py-1 text-xs capitalize">{project.project_type}</span></div><p className="mt-2 text-sm text-slate-600">{doc?.content?.slice(0,150) ?? "No document preview available."}{doc?.content && doc.content.length > 150 ? "…" : ""}</p><p className="mt-3 text-xs text-slate-500">{new Date(project.created_at).toLocaleString()}</p></Link>; })}</div>}
    </section></div></main>;
}
