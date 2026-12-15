// Fake profile data. Swap the function bodies for real database queries later;
// pages and server actions only depend on these functions and types.
//
// Profiles live in a module-level array, so edits made from /dashboard last
// only as long as the server process (and on Vercel, only within one function
// instance). That's fine for a demo; a database fixes it.

import { cacheTag, updateTag } from "next/cache";

import { defaultThemeId, type ThemeId } from "@/lib/themes";

export type ProfileLink = {
  id: string;
  title: string;
  url: string;
};

export type Profile = {
  username: string;
  /** Clerk user id of the owner. `null` for the demo profiles nobody owns. */
  ownerId: string | null;
  name: string;
  bio: string;
  avatarUrl: string;
  /** Page look (colors + button style). See `src/lib/themes.ts`. */
  theme: ThemeId;
  links: ProfileLink[];
};

/** Fields saved by the profile form. Links are edited one at a time (see the link writes below). */
export type ProfileEdit = Pick<Profile, "name" | "bio">;

export type LinkInput = Pick<ProfileLink, "title" | "url">;

const profiles: Profile[] = [
  {
    username: "ada",
    ownerId: null,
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
    ownerId: null,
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
    ownerId: null,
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

/** Usernames that would collide with app routes. */
const RESERVED_USERNAMES = new Set([
  "api",
  "dashboard",
  "sign-in",
  "sign-up",
  "settings",
  "admin",
  "_next",
]);

export const USERNAME_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;

const usernameTag = (username: string) => `profile:${username}`;
const ownerTag = (ownerId: string) => `owner:${ownerId}`;
const ALL_USERNAMES_TAG = "usernames";

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

export async function getProfile(username: string): Promise<Profile | null> {
  "use cache";
  const key = username.toLowerCase();
  cacheTag(usernameTag(key));
  return structuredClone(profiles.find((p) => p.username === key) ?? null);
}

export async function getAllUsernames(): Promise<string[]> {
  "use cache";
  cacheTag(ALL_USERNAMES_TAG);
  return profiles.map((p) => p.username);
}

/**
 * The profile owned by a Clerk user, if any. Callers must pass the id of the
 * signed-in user (from `auth()`), never an id taken from the request.
 */
export async function getProfileByOwner(ownerId: string): Promise<Profile | null> {
  "use cache";
  cacheTag(ownerTag(ownerId));
  return structuredClone(profiles.find((p) => p.ownerId === ownerId) ?? null);
}

// ---------------------------------------------------------------------------
// Writes (call only from server actions, after checking `auth()`)
// ---------------------------------------------------------------------------

export class ProfileError extends Error {}

export async function createProfile(
  ownerId: string,
  input: { username: string; name: string; avatarUrl: string },
): Promise<Profile> {
  const username = input.username.toLowerCase();
  if (!USERNAME_PATTERN.test(username)) {
    throw new ProfileError(
      "Usernames are 3–30 characters: lowercase letters, numbers and dashes, not starting or ending with a dash.",
    );
  }
  if (RESERVED_USERNAMES.has(username)) {
    throw new ProfileError("That username is reserved.");
  }
  if (profiles.some((p) => p.ownerId === ownerId)) {
    throw new ProfileError("You already have a page.");
  }
  if (profiles.some((p) => p.username === username)) {
    throw new ProfileError("That username is taken.");
  }

  const profile: Profile = {
    username,
    ownerId,
    name: input.name,
    bio: "",
    avatarUrl: input.avatarUrl,
    theme: defaultThemeId,
    links: [],
  };
  profiles.push(profile);

  updateTag(usernameTag(username));
  updateTag(ownerTag(ownerId));
  updateTag(ALL_USERNAMES_TAG);
  return structuredClone(profile);
}

/** Updates the profile owned by `ownerId`. There is no way to target someone else's. */
export async function updateOwnProfile(ownerId: string, edit: ProfileEdit): Promise<Profile> {
  const profile = ownProfile(ownerId);
  if (!profile) throw new ProfileError("You don't have a page yet.");

  profile.name = edit.name;
  profile.bio = edit.bio;

  invalidate(profile);
  return structuredClone(profile);
}

// Link writes. Like `updateOwnProfile`, each only touches the profile owned by
// `ownerId`, and returns null when that profile or the link doesn't exist.

export async function addLink(ownerId: string, input: LinkInput): Promise<ProfileLink | null> {
  const profile = ownProfile(ownerId);
  if (!profile) return null;
  const link: ProfileLink = { id: crypto.randomUUID(), ...input };
  profile.links.push(link);
  invalidate(profile);
  return structuredClone(link);
}

export async function updateLink(
  ownerId: string,
  linkId: string,
  input: LinkInput,
): Promise<ProfileLink | null> {
  const profile = ownProfile(ownerId);
  const link = profile?.links.find((l) => l.id === linkId);
  if (!profile || !link) return null;
  Object.assign(link, input);
  invalidate(profile);
  return structuredClone(link);
}

export async function deleteLink(ownerId: string, linkId: string): Promise<ProfileLink | null> {
  const profile = ownProfile(ownerId);
  if (!profile) return null;
  // Refresh even when the link is already gone, so a stale dashboard drops it.
  invalidate(profile);
  const index = profile.links.findIndex((l) => l.id === linkId);
  if (index === -1) return null;
  const [deleted] = profile.links.splice(index, 1);
  return deleted;
}

/**
 * Puts the owner's links in the order of `linkIds`, which must contain every
 * existing link id exactly once. Returns null otherwise.
 */
export async function reorderLinks(
  ownerId: string,
  linkIds: string[],
): Promise<ProfileLink[] | null> {
  const profile = ownProfile(ownerId);
  if (!profile) return null;
  // Refresh even on a stale order, so the dashboard shows the current list.
  invalidate(profile);
  if (linkIds.length !== profile.links.length) return null;
  const byId = new Map(profile.links.map((l) => [l.id, l]));
  const reordered = linkIds.map((id) => byId.get(id));
  if (new Set(linkIds).size !== linkIds.length || reordered.includes(undefined)) {
    return null;
  }
  profile.links = reordered as ProfileLink[];
  return structuredClone(profile.links);
}

function ownProfile(ownerId: string): Profile | undefined {
  return profiles.find((p) => p.ownerId === ownerId);
}

/** Refreshes the cached reads of `profile` (its public page and the owner's dashboard). */
function invalidate(profile: Profile) {
  updateTag(usernameTag(profile.username));
  if (profile.ownerId) updateTag(ownerTag(profile.ownerId));
}
