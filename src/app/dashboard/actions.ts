"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import {
  createProfile,
  ProfileError,
  updateOwnProfile,
  type ProfileLink,
} from "@/lib/profiles";

export type FormState = { error?: string; saved?: boolean };

const MAX_LINKS = 20;

// Every action re-reads the session itself: the proxy redirect and the page's
// own check don't protect a server action, which can be called directly.
async function requireUserId(): Promise<string> {
  const { userId } = await auth();
  if (!userId) throw new ProfileError("You need to sign in again.");
  return userId;
}

function text(formData: FormData, key: string, max: number): string {
  const value = String(formData.get(key) ?? "").trim();
  if (value.length > max) throw new ProfileError(`${key} must be at most ${max} characters.`);
  return value;
}

function parseLinkUrl(raw: string): string {
  // Only http(s): anything else (javascript:, data:) would end up as an
  // <a href> on the public page.
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new ProfileError(`"${raw}" isn't a valid URL. Include https://.`);
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new ProfileError(`"${raw}" must start with https:// or http://.`);
  }
  return raw;
}

async function run(fn: () => Promise<void>): Promise<FormState> {
  try {
    await fn();
    return { saved: true };
  } catch (error) {
    if (error instanceof ProfileError) return { error: error.message };
    throw error;
  }
}

export async function claimUsername(_prev: FormState, formData: FormData): Promise<FormState> {
  return run(async () => {
    const userId = await requireUserId();
    const user = await currentUser();
    const username = text(formData, "username", 30);
    const name =
      [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.username || username;

    await createProfile(userId, {
      username,
      name,
      avatarUrl: user?.imageUrl ?? "/avatars/default.svg",
    });
  });
}

export async function saveProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  return run(async () => {
    const userId = await requireUserId();

    const name = text(formData, "name", 60);
    if (!name) throw new ProfileError("Name is required.");
    const bio = text(formData, "bio", 160);

    const titles = formData.getAll("linkTitle").map((v) => String(v).trim());
    const urls = formData.getAll("linkUrl").map((v) => String(v).trim());
    if (titles.length !== urls.length) throw new ProfileError("Malformed links.");

    const links: ProfileLink[] = [];
    titles.forEach((title, i) => {
      const url = urls[i];
      if (!title && !url) return; // skip blank rows
      if (!title) throw new ProfileError(`Link ${i + 1} needs a title.`);
      if (title.length > 60) throw new ProfileError(`Link ${i + 1}'s title is too long.`);
      links.push({ id: String(links.length + 1), title, url: parseLinkUrl(url) });
    });
    if (links.length > MAX_LINKS) throw new ProfileError(`At most ${MAX_LINKS} links.`);

    await updateOwnProfile(userId, { name, bio, links });
  });
}
