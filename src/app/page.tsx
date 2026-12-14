import Link from "next/link";
import { AuthNav } from "@/components/auth-nav";
import { getAllUsernames, getProfile } from "@/lib/profiles";
import { getTheme } from "@/lib/themes";

export default async function Home() {
  const usernames = await getAllUsernames();
  const profiles = (await Promise.all(usernames.map((u) => getProfile(u)))).filter(
    (p) => p !== null,
  );

  return (
    <>
    <header className="flex justify-end px-4 py-3">
      <AuthNav />
    </header>
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Linktree Clone</h1>
      <p className="max-w-sm text-zinc-600 dark:text-zinc-400">
        One page for all your links. Sign in to make yours, or try a profile:
      </p>
      <ul className="flex flex-wrap justify-center gap-3">
        {profiles.map((profile) => (
          <li key={profile.username}>
            <Link
              href={`/${profile.username}`}
              className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              /{profile.username}
              <span className="text-xs font-normal opacity-60">
                {getTheme(profile.theme).label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href="/dashboard"
        className="text-sm font-medium underline underline-offset-4 hover:text-zinc-600 dark:hover:text-zinc-300"
      >
        Edit your links
      </Link>
    </main>
    </>
  );
}
