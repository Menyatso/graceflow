import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-grace-grey px-5 py-10">
      <section className="mx-auto flex min-h-[80vh] max-w-xl flex-col justify-center rounded-3xl bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-grace-gold">Create. Flow. Grace.</p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-grace-navy">GRACEFLOW</h1>
        <p className="mt-3 text-lg text-slate-600">One App for Everything.</p>
        <p className="mt-6 leading-7 text-slate-600">Your creative workspace for turning meaningful ideas into content.</p>
        <div className="mt-8 flex flex-col gap-3">
          <Link className="rounded-xl bg-grace-navy px-5 py-3 text-center font-semibold text-white" href="/login">Log in</Link>
          <Link className="rounded-xl border border-grace-navy/20 px-5 py-3 text-center font-semibold text-grace-navy" href="/signup">Create an account</Link>
        </div>
      </section>
    </main>
  );
}
