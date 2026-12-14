"use client";

import Link from "next/link";
import { SignInButton, UserButton, useAuth } from "@clerk/nextjs";

/** Sign-in / dashboard links. Client-side so pages using it stay static. */
export function AuthNav() {
  const { isLoaded, isSignedIn } = useAuth();

  return (
    <nav className="flex h-8 items-center gap-3 text-sm">
      {!isLoaded ? null : isSignedIn ? (
        <>
          <Link href="/dashboard" className="font-medium hover:underline">
            Dashboard
          </Link>
          <UserButton />
        </>
      ) : (
        <SignInButton>
          <button className="rounded-full px-3 py-1 font-medium ring-1 ring-zinc-300 hover:bg-zinc-100 dark:ring-zinc-700 dark:hover:bg-zinc-800">
            Sign in
          </button>
        </SignInButton>
      )}
    </nav>
  );
}
