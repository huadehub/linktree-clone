import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getAllUsernames, getProfile } from "@/lib/profiles";

export async function generateStaticParams() {
  const usernames = await getAllUsernames();
  return usernames.map((username) => ({ username }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[username]">): Promise<Metadata> {
  const { username } = await params;
  const profile = await getProfile(username);
  if (!profile) return { title: "Profile not found" };
  return {
    title: `${profile.name} (@${profile.username})`,
    description: profile.bio,
  };
}

export default async function ProfilePage({ params }: PageProps<"/[username]">) {
  const { username } = await params;
  const profile = await getProfile(username);
  if (!profile) notFound();

  return (
    <main className="flex flex-1 justify-center bg-gradient-to-b from-zinc-100 to-zinc-200 px-4 py-16 dark:from-zinc-900 dark:to-black">
      <div className="flex w-full max-w-md flex-col items-center gap-6">
        <Image
          src={profile.avatarUrl}
          alt={`${profile.name}'s avatar`}
          width={96}
          height={96}
          priority
          className="size-24 rounded-full shadow-md ring-4 ring-white dark:ring-zinc-800"
        />
        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight">{profile.name}</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">@{profile.username}</p>
          {profile.bio && (
            <p className="mt-3 text-zinc-700 dark:text-zinc-300">{profile.bio}</p>
          )}
        </div>
        <ul className="flex w-full flex-col gap-3">
          {profile.links.map((link) => (
            <li key={link.id}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full rounded-xl bg-white px-5 py-4 text-center font-medium shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-md dark:bg-zinc-800 dark:ring-white/10"
              >
                {link.title}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
