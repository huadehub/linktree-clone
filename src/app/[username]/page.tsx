import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getAllUsernames, getProfile } from "@/lib/profiles";
import { getTheme } from "@/lib/themes";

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

  const theme = getTheme(profile.theme);

  return (
    <main
      data-theme={theme.id}
      className={`flex flex-1 justify-center px-4 pt-10 pb-12 sm:px-6 sm:py-16 ${theme.page}`}
    >
      <div className="flex w-full max-w-md flex-col items-center gap-5 sm:gap-6">
        <Image
          src={profile.avatarUrl}
          alt={`${profile.name}'s avatar`}
          width={96}
          height={96}
          priority
          className={`size-20 sm:size-24 ${theme.avatar}`}
        />
        <div className="w-full text-center break-words">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{profile.name}</h1>
          <p className={`text-sm ${theme.muted}`}>@{profile.username}</p>
          {profile.bio && (
            <p className={`mx-auto mt-3 max-w-prose text-[15px] leading-relaxed sm:text-base ${theme.bio}`}>
              {profile.bio}
            </p>
          )}
        </div>
        <ul className="flex w-full flex-col gap-3 sm:gap-4">
          {profile.links.map((link) => (
            <li key={link.id}>
              <a href={link.url} target="_blank" rel="noopener noreferrer" className={theme.link}>
                {link.title}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
