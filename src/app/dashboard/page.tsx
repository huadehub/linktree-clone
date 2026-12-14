import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUsername } from "@/lib/current-user";
import { getProfile } from "@/lib/profiles";
import { LinkEditor } from "./link-editor";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false },
};

export default async function DashboardPage() {
  const username = await getCurrentUsername();
  const profile = await getProfile(username);
  if (!profile) notFound();

  return (
    <main className="flex flex-1 justify-center bg-zinc-50 px-4 py-12 dark:bg-zinc-950">
      <div className="flex w-full max-w-2xl flex-col gap-8">
        <header className="flex items-center gap-4">
          <Image
            src={profile.avatarUrl}
            alt=""
            width={56}
            height={56}
            className="size-14 rounded-full ring-2 ring-white dark:ring-zinc-800"
          />
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-semibold tracking-tight">Your links</h1>
            <p className="truncate text-sm text-zinc-500 dark:text-zinc-400">
              {profile.name} · @{profile.username}
            </p>
          </div>
          <Link
            href={`/${profile.username}`}
            className="shrink-0 rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            View page
          </Link>
        </header>

        <LinkEditor links={profile.links} />
      </div>
    </main>
  );
}
