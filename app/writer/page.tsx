"use client";

import Link from "next/link";
import { useState } from "react";

export default function WriterPage() {
  const [brief, setBrief] = useState("");
  const [caption, setCaption] = useState("");
  const [projectId, setProjectId] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setCaption(""); setProjectId("");
    try {
      const response = await fetch("/api/write", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ brief }) });
      const data = await response.json();
      if (!response.ok) { setError(response.status === 429 ? "Daily limit reached" : data.error || "Caption generation failed."); return; }
      setCaption(data.caption); setProjectId(data.projectId);
    } catch { setError("Unable to reach the writing service. Please try again."); }
    finally { setBusy(false); }
  }
  return <main className="min-h-screen bg-grace-grey px-4 py-8"><div className="mx-auto max-w-2xl">
    <Link href="/dashboard" className="text-sm font-semibold text-grace-navy">← Dashboard</Link>
    <section className="mt-4 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
      <p className="text-xs font-bold uppercase tracking-widest text-grace-gold">Create. Flow. Grace.</p>
      <h1 className="mt-2 text-3xl font-bold text-grace-navy">AI Writer</h1>
      <p className="mt-2 text-sm text-slate-600">Describe the caption you need. Your result is saved automatically.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm font-semibold">Writing brief
          <textarea required minLength={10} maxLength={1000} value={brief} onChange={e => setBrief(e.target.value)} rows={6} className="mt-1 w-full rounded-xl border p-3" placeholder="Describe the message, audience and key details…" />
          <span className="mt-1 block text-right text-xs text-slate-500">{brief.length}/1000</span>
        </label>
        <button disabled={busy || brief.trim().length < 10} className="w-full rounded-xl bg-grace-navy px-5 py-3 font-semibold text-white disabled:opacity-50">{busy ? "Generating…" : "Generate caption"}</button>
      </form>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {caption && <article className="mt-6 rounded-2xl border border-slate-200 p-5"><h2 className="font-bold text-grace-navy">Your caption</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">{caption}</p><p className="mt-4 text-xs font-semibold text-green-700">Saved successfully to your Library.</p><Link href={projectId ? `/library/${projectId}` : "/library"} className="mt-4 inline-flex rounded-xl bg-grace-gold px-4 py-2 text-sm font-bold text-grace-navy">View in Library</Link></article>}
    </section>
  </div></main>;
}
