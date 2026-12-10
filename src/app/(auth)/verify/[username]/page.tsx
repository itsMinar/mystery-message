import UserVerifyForm from '@/components/forms/UserVerifyForm';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, KeyRound, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Verify Account - Mystery Message',
};

type AccountVerifyPageProps = {
  params: Promise<{
    username: string;
  }>;
};

export default async function AccountVerifyPage({
  params,
}: AccountVerifyPageProps) {
  const { username } = await params;

  return (
    <main className="flex flex-1 items-center justify-center px-5 py-12 md:px-8">
      <section className="w-full max-w-lg rounded-[2rem] border border-border/70 bg-white p-7 shadow-2xl shadow-primary/10 sm:p-10">
        <Link href="/sign-up" className="mb-9 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Back to sign up</Link>
        <div className="mb-8 text-center">
          <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><KeyRound className="h-6 w-6" /></span>
          <p className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary"><Sparkles className="h-3.5 w-3.5" /> One last step</p>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Check your inbox.</h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground">Enter the verification code we sent to your email to activate your account.</p>
          <p className="mt-2 text-sm font-semibold text-foreground">@{username}</p>
        </div>
        <UserVerifyForm username={username} />
        <p className="mt-7 flex items-center justify-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5" /> Your account details stay private</p>
        <Link href="/" className="mt-6 inline-flex w-full items-center justify-center gap-2 text-sm font-bold"><MessageCircle className="h-4 w-4 text-primary" /> mysterymessage</Link>
      </section>
    </main>
  );
}
