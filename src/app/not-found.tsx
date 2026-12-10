import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Compass, MessageCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'You Lost - Mystery Message',
};

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-16">
      <div className="w-full max-w-xl rounded-[2rem] border border-border/70 bg-white px-7 py-12 text-center shadow-2xl shadow-primary/10 sm:px-12">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Compass className="h-8 w-8" /></span>
        <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-primary">Error 404</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">This page is a mystery.</h1>
        <p className="mx-auto mb-8 mt-4 max-w-sm leading-7 text-muted-foreground">The link may be broken, or this page may have wandered off. Let’s get you back somewhere familiar.</p>
        <Link href="/" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-white shadow-lg shadow-primary/20 transition hover:bg-primary/90">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>
        <div className="mt-10 border-t border-border/70 pt-6 text-sm font-bold"><span className="inline-flex items-center gap-2"><MessageCircle className="h-4 w-4 text-primary" /> mysterymessage</span></div>
      </div>
    </main>
  );
}
