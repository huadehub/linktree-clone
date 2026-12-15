"use client";

import Link from "next/link";
import { UserButton, useAuth } from "@clerk/nextjs";
import { SiteLogo } from "@/components/site-logo";

const sections = [
  { href: "#looks", label: "Looks" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#examples", label: "Examples" },
  { href: "#faq", label: "FAQ" },
];

/**
 * Floating pill nav for the home page. Client-side (like AuthNav) so the page
 * stays static; signed-out buttons render until Clerk says otherwise.
 */
export function LandingNav() {
  const { isLoaded, isSignedIn } = useAuth();
  const signedIn = isLoaded && isSignedIn;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-5">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full bg-white py-2.5 pr-2.5 pl-5 text-zinc-900 shadow-lg shadow-black/10 sm:py-3 sm:pr-3 sm:pl-7">
        <SiteLogo />
        <ul className="hidden items-center gap-1 md:flex">
          {sections.map((s) => (
            <li key={s.href}>
              <a
                href={s.href}
                className="rounded-lg px-3 py-2 text-[15px] font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          {signedIn ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-full bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-700 sm:px-5 sm:py-3"
              >
                Dashboard
              </Link>
              <UserButton />
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="hidden rounded-lg bg-zinc-100 px-4 py-3 text-sm font-semibold transition hover:bg-zinc-200 sm:block"
              >
                Log in
              </Link>
              <Link
                href="/sign-up"
                className="rounded-full bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-700 sm:px-5 sm:py-3"
              >
                Sign up free
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
