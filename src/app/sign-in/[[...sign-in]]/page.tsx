import type { Metadata } from "next";
import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        {/* Clerk reads the URL (usePathname), so it renders at request time. */}
        <Suspense>
          <SignIn />
        </Suspense>
      </main>
    </>
  );
}
