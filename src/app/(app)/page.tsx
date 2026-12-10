import CarouselMessages from '@/components/CarouselMessages';
import { Button } from '@/components/ui/button';
import {
  ArrowDown,
  ArrowRight,
  LockKeyhole,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import Link from 'next/link';

const steps = [
  {
    step: '01',
    title: 'Claim your link',
    description:
      'Create a board in seconds and get a clean personal URL ready to drop anywhere.',
    icon: Sparkles,
  },
  {
    step: '02',
    title: 'Share it anywhere',
    description:
      'Post your link in bios, stories, or group chats so friends can write freely.',
    icon: Zap,
  },
  {
    step: '03',
    title: 'Read the real stuff',
    description:
      'Receive candid, funny, and heartfelt notes—100% anonymous, with full inbox control.',
    icon: ShieldCheck,
  },
];

export default function HomePage() {
  return (
    <main className="relative flex-1 overflow-hidden">
      {/* Subtle dot-grid backdrop */}
      <div
        aria-hidden="true"
        className="bg-dot-grid pointer-events-none absolute inset-x-0 top-0 h-[42rem] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_15%,#000_45%,transparent_100%)]"
      />

      {/* Hero */}
      <section className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="relative z-10">
          <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-primary/25 bg-card/85 px-4 py-1.5 text-xs font-semibold tracking-wide text-primary shadow-sm backdrop-blur-md sm:text-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            Anonymous messaging, crafted for honesty
          </div>

          <h1 className="max-w-3xl text-5xl font-black leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:text-[4.5rem]">
            Say what you
            <br />
            <span className="bg-gradient-to-r from-primary via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
              really think.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
            A calm, private corner of the internet for the honest notes people
            want to send you—without awkward names attached.
          </p>

          <div className="mt-9 flex w-full max-w-lg flex-col gap-3 sm:flex-row">
            <Link href="/sign-up" className="flex-1">
              <Button
                size="lg"
                className="group h-12 w-full rounded-full px-6 text-sm font-semibold shadow-xl shadow-primary/25 transition-all hover:shadow-primary/35 sm:text-base"
              >
                Create your board
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </Link>
            <a href="#how-it-works" className="flex-1">
              <Button
                size="lg"
                variant="outline"
                className="h-12 w-full rounded-full border-border/80 bg-card/75 px-6 text-sm font-semibold backdrop-blur-md hover:bg-secondary/80 sm:text-base"
              >
                How it works <ArrowDown className="ml-2 h-4 w-4" />
              </Button>
            </a>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border/60 pt-6 text-xs font-medium text-muted-foreground sm:text-sm">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" /> 100% Anonymous
            </span>
            <span className="inline-flex items-center gap-2">
              <LockKeyhole className="h-4 w-4 text-primary" /> Pause inbox anytime
            </span>
            <span className="inline-flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" /> Ready in 30 seconds
            </span>
          </div>
        </div>

        {/* Window-chrome Live Inbox preview */}
        <div className="relative mx-auto w-full max-w-xl">
          <div className="absolute -left-10 top-10 h-52 w-52 rounded-full bg-fuchsia-500/20 blur-3xl dark:bg-fuchsia-500/15" />
          <div className="absolute -right-8 bottom-0 h-56 w-56 rounded-full bg-primary/25 blur-3xl dark:bg-primary/20" />

          <div className="relative overflow-hidden rounded-[2rem] border border-border/80 bg-card/85 shadow-[0_32px_90px_-36px_rgba(74,49,139,0.4)] backdrop-blur-2xl">
            <div className="flex items-center justify-between border-b border-border/60 bg-secondary/40 px-5 py-3.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              </div>
              <span className="rounded-full bg-background/80 px-3 py-0.5 font-mono text-[11px] text-muted-foreground ring-1 ring-border/60">
                mysterymessage/u/you
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live
              </span>
            </div>

            <div className="p-4 sm:p-6">
              <CarouselMessages />
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-border/60 bg-secondary/50 p-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-sm ring-1 ring-border/60">
                  <LockKeyhole className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold">Your name stays out of it</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    No sender accounts required. Just honest words.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-5 -left-5 hidden items-center gap-3 rounded-2xl border border-border/80 bg-card/95 px-4 py-3 shadow-xl backdrop-blur-xl sm:flex">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <MessageSquareText className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold">Make room for the unexpected</p>
              <p className="text-xs text-muted-foreground">
                Honest notes from your circle.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bento How it works */}
      <section
        id="how-it-works"
        className="border-t border-border/60 bg-card/40 px-5 py-20 backdrop-blur-sm md:px-8 md:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-primary">
              How it works
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Three steps to an honest inbox.
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
              Built to stay out of the way so people can actually say what&apos;s
              on their mind.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {steps.map(({ step, title, description, icon: Icon }) => (
              <div
                key={step}
                className="group relative overflow-hidden rounded-3xl border border-border/70 bg-card p-7 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-xl hover:shadow-primary/10"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs font-bold text-muted-foreground">
                    {step}
                  </span>
                </div>
                <h3 className="mt-6 text-xl font-bold tracking-tight">
                  {title}
                </h3>
                <p className="mt-2.5 text-sm leading-7 text-muted-foreground">
                  {description}
                </p>
              </div>
            ))}
          </div>

          {/* Bottom CTA */}
          <div className="relative mt-16 overflow-hidden rounded-[2rem] border border-primary/20 bg-gradient-to-br from-[#1b1038] via-[#2c1961] to-primary p-8 text-white shadow-2xl shadow-primary/20 sm:p-12">
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-fuchsia-400/25 blur-3xl" />
            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-violet-200">
                  Get started free
                </p>
                <h3 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
                  Ready to hear what they really think?
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/75 sm:text-base">
                  Create your anonymous message board in seconds and share your
                  personal link today.
                </p>
              </div>
              <Link href="/sign-up" className="shrink-0">
                <Button
                  size="lg"
                  className="h-12 rounded-full bg-white px-7 text-sm font-bold text-[#241443] shadow-lg hover:bg-white/90 sm:text-base"
                >
                  Create your board <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
