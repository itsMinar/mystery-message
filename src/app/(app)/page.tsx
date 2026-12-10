import CarouselMessages from '@/components/CarouselMessages';
import { Button } from '@/components/ui/button';
import { ArrowDown, ArrowRight, LockKeyhole, MessageSquareText, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="flex-1 overflow-hidden">
      <section className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 md:px-8 md:py-28 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative z-10">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/80 px-4 py-2 text-sm font-semibold text-primary shadow-sm">
            <Sparkles className="h-4 w-4" />
            A little more honest. A lot more fun.
          </div>
          <h1 className="max-w-3xl text-5xl font-black leading-[1.04] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
            Say what you
            <br />
            <span className="bg-gradient-to-r from-primary via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
              really think.
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground sm:text-xl">
            A safe little corner of the internet for the messages you want to
            send—without putting your name on them.
          </p>
          <div className="mt-9 flex w-full max-w-xl flex-col gap-3 sm:flex-row">
            <Link href="/sign-up" className="flex-1">
              <Button size="lg" className="h-12 w-full rounded-full px-4 text-sm shadow-xl shadow-primary/20 sm:text-base">
                Create your message board <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <a href="#how-it-works" className="flex-1">
              <Button size="lg" variant="outline" className="h-12 w-full rounded-full border-border bg-white/70 px-4 text-sm sm:text-base">
                See how it works <ArrowDown className="ml-2 h-4 w-4" />
              </Button>
            </a>
          </div>
          <div className="mt-10 flex items-center gap-3 text-sm text-muted-foreground">
            <span className="flex -space-x-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-violet-100 text-xs">✦</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-pink-100 text-xs">♡</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-blue-100 text-xs">✉</span>
            </span>
            <span>Thoughtful notes, no awkward names attached.</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <div className="absolute -left-10 top-12 h-44 w-44 rounded-full bg-fuchsia-300/30 blur-3xl" />
          <div className="absolute -right-8 bottom-0 h-52 w-52 rounded-full bg-indigo-300/40 blur-3xl" />
          <div className="relative rounded-[2rem] border border-white/80 bg-white/75 p-4 shadow-[0_35px_100px_-40px_rgba(74,49,139,0.35)] backdrop-blur-xl sm:p-6">
            <div className="flex items-center justify-between px-2 pb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Your inbox</p>
                <p className="mt-1 text-xl font-bold tracking-tight">A little mystery ✨</p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">● Live</span>
            </div>
            <CarouselMessages />
            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-secondary/70 p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                <LockKeyhole className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold">Your name stays out of it</p>
                <p className="mt-0.5 text-xs text-muted-foreground">Simple, private, and delightfully anonymous.</p>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-6 -left-6 hidden items-center gap-3 rounded-2xl border border-white bg-white px-4 py-3 shadow-xl sm:flex">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-primary"><MessageSquareText className="h-5 w-5" /></span>
            <div><p className="text-sm font-bold">Your people have things to say</p><p className="text-xs text-muted-foreground">Make space for the unexpected.</p></div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-y border-border/60 bg-white/70 px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">Easy as one, two, done</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Make room for honest words.</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ['01', 'Make your board', 'Create an account and get your own personal link.'],
              ['02', 'Share it around', 'Send the link to your friends, group chat, or followers.'],
              ['03', 'Get the good stuff', 'Read what people really think, completely anonymously.'],
            ].map(([step, title, description]) => (
              <div key={step} className="rounded-3xl border border-border/70 bg-background p-6 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5">
                <span className="text-sm font-black text-primary">{step}</span>
                <h3 className="mt-5 text-xl font-bold tracking-tight">{title}</h3>
                <p className="mt-2 leading-7 text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
