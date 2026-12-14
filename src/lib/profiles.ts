// Fake profile data, held in memory. Swap the function bodies below for real
// database queries later; pages and actions only depend on these functions and
// types.
//
// Edits made through the link mutations live in this server process only: they
// reset on restart and aren't shared between server instances.

import { cacheTag } from "next/cache";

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
  links: ProfileLink[];
};

const profiles: Profile[] = [
  {
    username: "ada",
    name: "Ada Lovelace",
    bio: "Writing the first programs, one punch card at a time.",
    avatarUrl: "/avatars/ada.svg",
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
    links: [
      { id: "1", title: "Latest episode", url: "https://example.com/river/latest" },
      { id: "2", title: "YouTube", url: "https://youtube.com" },
    ],
  },
];

/** Cache tag for everything derived from one profile. Pass to `updateTag` after a mutation. */
export function profileTag(username: string): string {
  return `profile:${username.toLowerCase()}`;
}

function findProfile(username: string): Profile | undefined {
  return profiles.find((p) => p.username === username.toLowerCase());
}

export async function getProfile(username: string): Promise<Profile | null> {
  "use cache";
  cacheTag(profileTag(username));
  return findProfile(username) ?? null;
}

export async function getAllUsernames(): Promise<string[]> {
  "use cache";
  return profiles.map((p) => p.username);
}

export type LinkInput = Pick<ProfileLink, "title" | "url">;

// Link mutations. Each returns null when the profile or link doesn't exist.
// Callers validate input and invalidate `profileTag(username)` afterwards.

export async function addLink(
  username: string,
  input: LinkInput,
): Promise<ProfileLink | null> {
  const profile = findProfile(username);
  if (!profile) return null;
  const link: ProfileLink = { id: crypto.randomUUID(), ...input };
  profile.links.push(link);
  return link;
}

export async function updateLink(
  username: string,
  linkId: string,
  input: LinkInput,
): Promise<ProfileLink | null> {
  const link = findProfile(username)?.links.find((l) => l.id === linkId);
  if (!link) return null;
  Object.assign(link, input);
  return link;
}

export async function deleteLink(
  username: string,
  linkId: string,
): Promise<ProfileLink | null> {
  const profile = findProfile(username);
  const index = profile?.links.findIndex((l) => l.id === linkId) ?? -1;
  if (!profile || index === -1) return null;
  return profile.links.splice(index, 1)[0];
}

/**
 * Puts the profile's links in the order of `linkIds`, which must contain every
 * existing link id exactly once. Returns null otherwise.
 */
export async function reorderLinks(
  username: string,
  linkIds: string[],
): Promise<ProfileLink[] | null> {
  const profile = findProfile(username);
  if (!profile || linkIds.length !== profile.links.length) return null;
  const byId = new Map(profile.links.map((l) => [l.id, l]));
  const reordered = linkIds.map((id) => byId.get(id));
  if (new Set(linkIds).size !== linkIds.length || reordered.includes(undefined)) {
    return null;
  }
  profile.links = reordered as ProfileLink[];
  return profile.links;
}
