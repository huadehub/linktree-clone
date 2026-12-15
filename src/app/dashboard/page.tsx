import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { AuthNav } from "@/components/auth-nav";
import { getProfileByOwner } from "@/lib/profiles";
import { ClaimForm } from "./claim-form";
import { LinkEditor } from "./link-editor";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false },
};

export default function DashboardPage() {
  return (
    <>
      <header className="flex items-center justify-between px-4 py-3">
        <Link href="/" className="font-semibold">
          Linktree Clone
        </Link>
        <AuthNav />
      </header>
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 px-4 py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Your page</h1>
        <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
          <Editor />
        </Suspense>
      </main>
    </>
  );
}

async function Editor() {
  // The only gate for this page: signed-out visitors are sent to /sign-in.
  // (Inside <Suspense>, so the redirect streams in after a 200, not a 307.)
  const { userId } = await auth.protect();

  const profile = await getProfileByOwner(userId);
  if (!profile) return <ClaimForm />;

  return (
    <div className="flex flex-col gap-10">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Live at{" "}
        <Link href={`/${profile.username}`} className="font-medium text-zinc-900 underline dark:text-white">
          /{profile.username}
        </Link>
      </p>
      <ProfileForm profile={{ name: profile.name, bio: profile.bio }} />
      <LinkEditor links={profile.links} />
    </div>
  );
}
