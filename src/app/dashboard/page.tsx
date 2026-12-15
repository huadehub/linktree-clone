import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { SiteHeader } from "@/components/site-header";
import { getProfileByOwner } from "@/lib/profiles";
import { ClaimForm } from "./claim-form";
import { LinkEditor } from "./link-editor";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false },
};

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 px-4 py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Your page</h1>
        <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
          <Editor searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}

async function Editor({ searchParams }: Pick<PageProps<"/dashboard">, "searchParams">) {
  // The only gate for this page: signed-out visitors are sent to /sign-in.
  // (Inside <Suspense>, so the redirect streams in after a 200, not a 307.)
  const { userId } = await auth.protect();

  const profile = await getProfileByOwner(userId);
  if (!profile) {
    // ?username=… comes from the home page's "Claim your page" box. It only
    // pre-fills the input; claimUsername validates whatever is submitted.
    const { username } = await searchParams;
    const suggested = typeof username === "string" ? username.trim().toLowerCase().slice(0, 30) : "";
    return <ClaimForm defaultUsername={suggested} />;
  }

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
