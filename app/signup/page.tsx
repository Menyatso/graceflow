import { AuthForm } from "@/components/auth-form";
export default function SignupPage() {
  return <main className="flex min-h-screen items-center justify-center bg-grace-grey p-5"><section className="w-full max-w-md rounded-3xl bg-white p-7 shadow-sm"><p className="text-xs font-bold uppercase tracking-[0.2em] text-grace-gold">Create. Flow. Grace.</p><h1 className="mt-3 text-3xl font-bold text-grace-navy">Create your account</h1><p className="mt-2 text-slate-600">Start building in your creative workspace.</p><AuthForm mode="signup" /></section></main>;
}
