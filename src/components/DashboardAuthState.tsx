'use client';

import { Button } from '@/components/ui/button';
import { ArrowRight, Loader2, LockKeyhole, Sparkles } from 'lucide-react';
import Link from 'next/link';

type DashboardAuthStateProps = {
  status: 'loading' | 'unauthenticated';
};

export default function DashboardAuthState({
  status,
}: DashboardAuthStateProps) {
  if (status === 'loading') {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-5 py-16 md:px-8">
        <div className="w-full max-w-md rounded-[2rem] border border-border/70 bg-white px-7 py-12 text-center shadow-2xl shadow-primary/10 sm:px-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Loader2 className="h-6 w-6 animate-spin" />
          </span>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-primary">
            <Sparkles className="h-3.5 w-3.5" /> Loading board
          </p>
          <h1 className="mt-4 text-2xl font-black tracking-tight sm:text-3xl">
            Preparing your inbox…
          </h1>
          <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
            Just a moment while we load your session and messages.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-5 py-16 md:px-8">
      <div className="w-full max-w-md rounded-[2rem] border border-border/70 bg-white px-7 py-12 text-center shadow-2xl shadow-primary/10 sm:px-10">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <LockKeyhole className="h-6 w-6" />
        </span>
        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-primary">
          Members only
        </p>
        <h1 className="mt-4 text-2xl font-black tracking-tight sm:text-3xl">
          Sign in to view your board
        </h1>
        <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
          Log in to access your anonymous inbox, copy your link, and manage
          incoming messages.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/sign-in">
            <Button className="h-11 w-full rounded-full px-6 shadow-lg shadow-primary/20 sm:w-auto">
              Sign in <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
          <Link href="/">
            <Button
              variant="outline"
              className="h-11 w-full rounded-full px-6 sm:w-auto"
            >
              Back to home
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
