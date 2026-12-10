import SendMessageForm from '@/components/forms/SendMessageForm';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, LockKeyhole, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Send Message - Mystery Message',
};

type SendMessagePageProps = {
  params: Promise<{
    username: string;
  }>;
};

export default async function SendMessagePage({
  params,
}: SendMessagePageProps) {
  const { username } = await params;

  return (
    <main className="flex flex-1 items-center px-5 py-12 md:px-8">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-border/70 bg-white shadow-2xl shadow-primary/10 md:grid-cols-[0.85fr_1.15fr]">
        <section className="relative flex min-h-64 flex-col justify-between overflow-hidden bg-gradient-to-br from-[#241443] via-[#392278] to-primary p-8 text-white md:p-10">
          <div className="absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-fuchsia-400/20 blur-3xl" />
          <Link href="/" className="relative inline-flex items-center gap-2 text-sm font-bold text-white/75 hover:text-white"><MessageCircle className="h-4 w-4" /> mysterymessage</Link>
          <div className="relative mt-12 md:mt-0">
            <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10"><Sparkles className="h-6 w-6" /></span>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-white/60">A note for</p>
            <h1 className="mt-2 break-all text-4xl font-black tracking-tight">@{username}</h1>
            <p className="mt-4 max-w-sm leading-7 text-white/75">Say something kind, funny, or real. Your identity stays a mystery.</p>
          </div>
          <div className="relative mt-8 flex items-center gap-2 text-sm text-white/70"><ShieldCheck className="h-4 w-4" /> Always anonymous</div>
        </section>
        <section className="p-7 sm:p-10 md:p-12">
          <div className="mb-7">
            <p className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary"><LockKeyhole className="h-3.5 w-3.5" /> Private by design</p>
            <h2 className="text-3xl font-black tracking-tight">Send a little mystery.</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">No names, no pressure. Just leave them a message.</p>
          </div>
          <SendMessageForm username={username} />
          <Separator className="my-7" />
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-sm text-muted-foreground">Want your own anonymous inbox?</p>
            <Link href="/sign-up">
              <Button variant="outline" className="rounded-full">
                Make your board <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
