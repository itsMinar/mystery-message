'use client';

import { User } from 'next-auth';
import { signOut, useSession } from 'next-auth/react';
import Link from 'next/link';
import { ArrowRight, MessageCircle, Sparkles } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { Button } from './ui/button';

export default function Navbar() {
  const { data: session } = useSession();
  const user: User = session?.user as User;

  return (
    <nav className="sticky top-0 z-30 border-b border-border/60 bg-background/75 px-5 py-3.5 backdrop-blur-2xl md:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <Link href="/" className="group flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition-transform group-hover:-rotate-6">
            <MessageCircle className="h-5 w-5" />
          </span>
          <span className="text-lg font-extrabold tracking-tight">
            mystery<span className="text-primary">message</span>
          </span>
        </Link>
        <div className="flex items-center gap-2.5 sm:gap-3">
          <ThemeToggle />
          {session ? (
            <>
              <Link
                href="/dashboard"
                className="hidden items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-secondary hover:text-foreground sm:inline-flex"
              >
                Dashboard
              </Link>
              <span className="hidden text-sm text-muted-foreground md:block">
                Hey, <span className="font-semibold text-foreground">{user.username || user.email}</span>
              </span>
              <Button
                onClick={() => signOut()}
                className="rounded-full px-4 sm:px-5"
                variant="secondary"
              >
                Sign out <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="hidden text-sm font-semibold text-muted-foreground transition hover:text-foreground sm:block"
              >
                Sign in
              </Link>
              <Link href="/sign-up">
                <Button className="rounded-full px-4 shadow-lg shadow-primary/20 sm:px-5">
                  Get started <Sparkles className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
