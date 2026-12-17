import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function LibraryItemPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: project } = await supabase.from("projects").select("id,title,project_type,created_at,documents(id,title,content,created_at)").eq("id", params.id).eq("user_id", user.id).maybeSingle();
  if (!project) notFound();
  const docs = Array.isArray(project.documents) ? project.documents : [];
  return <main className="min-h-screen bg-grace-grey px-4 py-8"><div className="mx-auto max-w-2xl"><Link href="/library" className="text-sm font-semibold text-grace-navy">← Library</Link><article className="mt-4 rounded-3xl bg-white p-6 shadow-sm"><h1 className="text-2xl font-bold text-grace-navy">{project.title}</h1><p className="mt-2 text-xs text-slate-500">{project.project_type} · {new Date(project.created_at).toLocaleString()}</p>{docs.map(doc => <section key={doc.id} className="mt-6 border-t pt-5"><h2 className="font-semibold">{doc.title}</h2><p className="mt-3 whitespace-pre-wrap leading-7 text-slate-700">{doc.content}</p></section>)}</article></div></main>;
}
