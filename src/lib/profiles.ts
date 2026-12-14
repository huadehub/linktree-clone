// Fake profile data. Swap `getProfile` / `getAllUsernames` for real database
// queries later; pages only depend on these functions and types.

import type { ThemeId } from "@/lib/themes";

export type ProfileLink = {
  id: string;
  title: string;
  url: string;
};

export type Profile = {
  username: string;
  name: string;
  bio: string;
  avatarUrl: string;
  /** Page look (colors + button style). See `src/lib/themes.ts`. */
  theme: ThemeId;
  links: ProfileLink[];
};

const profiles: Profile[] = [
  {
    username: "ada",
    name: "Ada Lovelace",
    bio: "Writing the first programs, one punch card at a time.",
    avatarUrl: "/avatars/ada.svg",
    theme: "classic",
    links: [
      { id: "1", title: "My blog", url: "https://example.com/ada/blog" },
      { id: "2", title: "Notes on the Analytical Engine", url: "https://example.com/ada/notes" },
      { id: "3", title: "GitHub", url: "https://github.com" },
      { id: "4", title: "Newsletter", url: "https://example.com/ada/newsletter" },
    ],
  },
  {
    username: "sam",
    name: "Sam Rivera",
    bio: "Designer & illustrator. Coffee-powered.",
    avatarUrl: "/avatars/sam.svg",
    theme: "sunset",
    links: [
      { id: "1", title: "Portfolio", url: "https://example.com/sam" },
      { id: "2", title: "Dribbble", url: "https://dribbble.com" },
      { id: "3", title: "Shop my prints", url: "https://example.com/sam/shop" },
    ],
  },
  {
    username: "river",
    name: "River Chen",
    bio: "Podcasts about food, travel and everything in between.",
    avatarUrl: "/avatars/river.svg",
    theme: "retro",
    links: [
      { id: "1", title: "Latest episode", url: "https://example.com/river/latest" },
      { id: "2", title: "YouTube", url: "https://youtube.com" },
    ],
  },
];

export async function getProfile(username: string): Promise<Profile | null> {
  "use cache";
  return profiles.find((p) => p.username === username.toLowerCase()) ?? null;
}

export async function getAllUsernames(): Promise<string[]> {
  "use cache";
  return profiles.map((p) => p.username);
}
