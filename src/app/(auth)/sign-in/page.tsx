import SignInForm from '@/components/forms/SignInForm';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, LockKeyhole, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Sign In - Mystery Message',
};

export default function SignInPage() {
  return (
    <main className="flex flex-1 items-center px-5 py-12 md:px-8">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-border/70 bg-white shadow-2xl shadow-primary/10 md:grid-cols-2">
        <section className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#241443] via-[#392278] to-primary p-10 text-white md:flex">
          <div className="absolute -right-20 top-24 h-72 w-72 rounded-full bg-fuchsia-400/20 blur-3xl" />
          <Link href="/" className="relative inline-flex items-center gap-2 text-sm font-bold text-white/80 hover:text-white"><ArrowLeft className="h-4 w-4" /> Back home</Link>
          <div className="relative">
            <span className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10"><MessageCircle className="h-7 w-7" /></span>
            <h2 className="text-4xl font-black leading-tight tracking-tight">A little mystery<br />goes a long way.</h2>
            <p className="mt-4 max-w-sm leading-7 text-white/70">Your private inbox for the honest, kind, and unexpected things people want to say.</p>
          </div>
          <div className="relative flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4">
            <ShieldCheck className="h-5 w-5 shrink-0 text-violet-200" />
            <p className="text-sm text-white/80">Your identity stays yours. Every message stays anonymous.</p>
          </div>
        </section>
        <section className="p-7 sm:p-10 md:p-12">
          <Link href="/" className="mb-10 inline-flex items-center gap-2 text-sm font-bold tracking-tight md:hidden"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-white"><MessageCircle className="h-4 w-4" /></span> mysterymessage</Link>
          <div className="mb-8">
            <p className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary"><Sparkles className="h-3.5 w-3.5" /> Welcome back</p>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Sign in to your space</h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Pick up where you left off. Your inbox is waiting.</p>
          </div>
          <SignInForm />
          <div className="mt-7 border-t border-border/70 pt-6 text-center text-sm text-muted-foreground">
            New around here?{' '}
            <Link href="/sign-up" className="font-bold text-primary hover:underline">Create an account</Link>
          </div>
          <p className="mt-7 flex items-center justify-center gap-2 text-xs text-muted-foreground"><LockKeyhole className="h-3.5 w-3.5" /> Private by design</p>
        </section>
      </div>
    </main>
  );
}
