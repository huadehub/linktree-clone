"use client";

import Link from "next/link";
import { UserButton, useAuth } from "@clerk/nextjs";

/**
 * Right side of the navbar: Log in / Sign up for visitors, Dashboard + account
 * menu once signed in. Client-side so pages using it stay static.
 */
export function AuthNav() {
  const { isLoaded, isSignedIn } = useAuth();

  return (
    <nav aria-label="Account" className="flex h-8 items-center gap-2 text-sm whitespace-nowrap sm:gap-3">
      {!isLoaded ? (
        // Same footprint as the signed-out buttons so nothing shifts on load.
        <span aria-hidden className="h-8 w-40" />
      ) : isSignedIn ? (
        <>
          <Link
            href="/dashboard"
            className="rounded-full px-3 py-1.5 font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            Dashboard
          </Link>
          <UserButton />
        </>
      ) : (
        <>
          <Link
            href="/sign-in"
            className="rounded-full px-3 py-1.5 font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            Log in
          </Link>
          <Link
            href="/sign-up"
            className="rounded-full bg-zinc-900 px-4 py-1.5 font-medium text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Sign up free
          </Link>
        </>
      )}
    </nav>
  );
}
