import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return <main className="min-h-screen bg-grace-grey px-4 py-8 sm:px-6">
    <div className="mx-auto max-w-3xl">
      <header className="rounded-2xl bg-grace-navy p-6 text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-grace-gold">Create. Flow. Grace.</p>
        <h1 className="mt-3 text-3xl font-bold">Your workspace</h1>
        <p className="mt-2 break-all text-sm text-white/75">{user.email}</p>
      </header>
      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link href="/brand-kit" className="rounded-2xl bg-white p-5 shadow-sm"><h2 className="font-bold">Brand Kit</h2><p className="mt-2 text-sm text-slate-600">Save your ministry name, colours and master prompt.</p></Link>
        <Link href="/writer" className="rounded-2xl bg-white p-5 shadow-sm"><h2 className="font-bold">AI Writing</h2><p className="mt-2 text-sm text-slate-600">Create and save a caption from a prompt.</p></Link>
        <Link href="/library" className="rounded-2xl bg-white p-5 shadow-sm"><h2 className="font-bold">Cloud Library</h2><p className="mt-2 text-sm text-slate-600">Find your saved projects and writing.</p></Link>
      </section>
    </div>
  </main>;
}
