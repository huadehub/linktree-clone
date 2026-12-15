import Image from "next/image";
import Link from "next/link";
import type { Profile } from "@/lib/profiles";
import { getTheme } from "@/lib/themes";

/**
 * A profile page shrunk into a phone frame, in the profile's own theme.
 * The whole phone links to the real page.
 */
export function PhonePreview({ profile, className = "" }: { profile: Profile; className?: string }) {
  const theme = getTheme(profile.theme);

  return (
    <Link
      href={`/${profile.username}`}
      aria-label={`See ${profile.name}'s page`}
      className={`block w-[250px] shrink-0 rounded-[2.75rem] bg-zinc-950 p-2.5 shadow-2xl shadow-black/30 ring-1 ring-white/10 transition duration-300 hover:-translate-y-1 ${className}`}
    >
      <div
        className={`relative flex h-[500px] flex-col items-center gap-3 overflow-hidden rounded-[2.25rem] px-4 pt-12 text-sm ${theme.page}`}
      >
        {/* Camera notch */}
        <span className="absolute top-3 left-1/2 h-5 w-20 -translate-x-1/2 rounded-full bg-zinc-950" />
        <Image
          src={profile.avatarUrl}
          alt=""
          width={64}
          height={64}
          className={`size-16 ${theme.avatar}`}
        />
        <div className="w-full text-center break-words">
          <p className="text-base font-semibold tracking-tight">{profile.name}</p>
          <p className={`text-xs ${theme.muted}`}>@{profile.username}</p>
        </div>
        <div className="mt-1 flex w-full flex-col gap-2.5">
          {profile.links.slice(0, 4).map((link) => (
            <span key={link.id} className={`${theme.link} min-h-11! py-2! text-[13px]`}>
              {link.title}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
