'use client';

import { ArrowRight, LayoutDashboard, LogOut, Menu, MessageCircle, Sparkles, X } from 'lucide-react';
import { User } from 'next-auth';
import { signOut, useSession } from 'next-auth/react';
import Link from 'next/link';
import { useState } from 'react';
import ThemeToggle from './ThemeToggle';
import { Button } from './ui/button';

export default function Navbar() {
  const { data: session } = useSession();
  const user: User = session?.user as User;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6 md:px-8 md:py-3.5">
        <Link
          href="/"
          onClick={() => setMobileMenuOpen(false)}
          className="group flex min-w-0 items-center gap-2.5 sm:gap-3"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition-transform group-hover:-rotate-6 sm:h-10 sm:w-10 sm:rounded-2xl">
            <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
          </span>
          <span className="truncate text-base font-extrabold tracking-tight sm:text-lg">
            mystery<span className="text-primary">message</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {session ? (
            <>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-secondary hover:text-foreground"
              >
                Dashboard
              </Link>
              <span className="max-w-[180px] truncate text-sm text-muted-foreground">
                Hey,{' '}
                <span className="font-semibold text-foreground">
                  {user.username || user.email}
                </span>
              </span>
              <Button
                onClick={() => signOut()}
                className="rounded-full px-5"
                variant="secondary"
              >
                Sign out <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground transition hover:bg-secondary hover:text-foreground"
              >
                Sign in
              </Link>
              <Link href="/sign-up">
                <Button className="rounded-full px-5 shadow-lg shadow-primary/20">
                  Get started <Sparkles className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="h-9 w-9 rounded-full border border-border/70 bg-secondary/60"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile dropdown drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-border/60 bg-background/95 px-4 pb-5 pt-3 shadow-xl backdrop-blur-2xl sm:px-6 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2.5">
            {session ? (
              <>
                <div className="rounded-2xl border border-border/60 bg-secondary/50 px-4 py-3 text-sm">
                  <p className="text-xs text-muted-foreground">Signed in as</p>
                  <p className="truncate font-semibold text-foreground">
                    {user.username ? `@${user.username}` : user.email}
                  </p>
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full"
                >
                  <Button
                    variant="outline"
                    className="h-11 w-full justify-start rounded-xl px-4 font-semibold"
                  >
                    <LayoutDashboard className="mr-2.5 h-4 w-4 text-primary" />
                    Dashboard
                  </Button>
                </Link>
                <Button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    signOut();
                  }}
                  variant="secondary"
                  className="h-11 w-full justify-start rounded-xl px-4 font-semibold"
                >
                  <LogOut className="mr-2.5 h-4 w-4" />
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full"
                >
                  <Button
                    variant="outline"
                    className="h-11 w-full rounded-xl font-semibold"
                  >
                    Sign in
                  </Button>
                </Link>
                <Link
                  href="/sign-up"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full"
                >
                  <Button className="h-11 w-full rounded-xl font-semibold shadow-lg shadow-primary/20">
                    Get started <Sparkles className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
