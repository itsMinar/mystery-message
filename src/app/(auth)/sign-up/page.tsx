import SignUpForm from '@/components/forms/SignUpForm';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Heart, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Sign Up - Mystery Message',
};

export default function SignUpPage() {
  return (
    <main className="flex flex-1 items-center px-5 py-12 md:px-8">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-border/70 bg-white shadow-2xl shadow-primary/10 md:grid-cols-2">
        <section className="relative hidden min-h-[680px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#241443] via-[#392278] to-primary p-10 text-white md:flex">
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-fuchsia-400/20 blur-3xl" />
          <Link href="/" className="relative inline-flex items-center gap-2 text-sm font-bold text-white/80 hover:text-white"><ArrowLeft className="h-4 w-4" /> Back home</Link>
          <div className="relative">
            <span className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10"><Heart className="h-7 w-7" /></span>
            <h2 className="text-4xl font-black leading-tight tracking-tight">Good things happen<br />when names disappear.</h2>
            <p className="mt-4 max-w-sm leading-7 text-white/70">Make your message board, share your link, and hear from your people in a whole new way.</p>
          </div>
          <div className="relative flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4">
            <ShieldCheck className="h-5 w-5 shrink-0 text-violet-200" />
            <p className="text-sm text-white/80">No profiles to browse. No identities to reveal. Just messages.</p>
          </div>
        </section>
        <section className="p-7 sm:p-10 md:p-12">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm font-bold tracking-tight md:hidden"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-white"><MessageCircle className="h-4 w-4" /></span> mysterymessage</Link>
          <div className="mb-7">
            <p className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary"><Sparkles className="h-3.5 w-3.5" /> Start something good</p>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Make it yours.</h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Create your account and get your own anonymous inbox.</p>
          </div>
          <SignUpForm />
          <div className="mt-7 border-t border-border/70 pt-6 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/sign-in" className="font-bold text-primary hover:underline">Sign in</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
