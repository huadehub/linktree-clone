"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import {
  addLink as addLinkToProfile,
  createProfile,
  deleteLink as deleteLinkFromProfile,
  getProfileByOwner,
  ProfileError,
  reorderLinks as reorderProfileLinks,
  updateLink as updateProfileLink,
  updateOwnProfile,
  type LinkInput,
} from "@/lib/profiles";

// Server Actions are public POST endpoints: every input here is untrusted.
// Every action re-reads the session itself: the proxy redirect and the page's
// own check don't protect a server action, which can be called directly. The
// profile to edit always comes from the session, never from the form.

export type FormState = { error?: string; saved?: boolean };

export type LinkFormState = {
  ok: boolean;
  /** The submitted values, so the form keeps them after a failed submit. */
  fields?: LinkInput;
  errors?: { title?: string; url?: string; form?: string };
};

export type ActionResult = { ok: true } | { ok: false; error: string };

const MAX_LINKS = 20;
const MAX_TITLE_LENGTH = 60;
const MAX_URL_LENGTH = 2048;
const SIGNED_OUT = "You need to sign in again.";
const NO_PAGE = "Claim your page first.";

async function requireUserId(): Promise<string> {
  const { userId } = await auth();
  if (!userId) throw new ProfileError(SIGNED_OUT);
  return userId;
}

function text(formData: FormData, key: string, max: number): string {
  const value = String(formData.get(key) ?? "").trim();
  if (value.length > max) throw new ProfileError(`${key} must be at most ${max} characters.`);
  return value;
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

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------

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

    await updateOwnProfile(userId, { name, bio });
  });
}

// ---------------------------------------------------------------------------
// Links
// ---------------------------------------------------------------------------

export async function addLink(
  _prev: LinkFormState,
  formData: FormData,
): Promise<LinkFormState> {
  const { userId } = await auth();
  const parsed = parseLinkInput(formData);
  if (!parsed.ok) return parsed;
  if (!userId) return { ok: false, fields: parsed.input, errors: { form: SIGNED_OUT } };

  const profile = await getProfileByOwner(userId);
  if (profile && profile.links.length >= MAX_LINKS) {
    return {
      ok: false,
      fields: parsed.input,
      errors: { form: `You can have up to ${MAX_LINKS} links.` },
    };
  }

  const link = await addLinkToProfile(userId, parsed.input);
  if (!link) return { ok: false, fields: parsed.input, errors: { form: NO_PAGE } };
  return { ok: true };
}

export async function updateLink(
  _prev: LinkFormState,
  formData: FormData,
): Promise<LinkFormState> {
  const { userId } = await auth();
  const id = formData.get("id");
  const parsed = parseLinkInput(formData);
  if (!parsed.ok) return parsed;
  if (!userId) return { ok: false, fields: parsed.input, errors: { form: SIGNED_OUT } };
  if (typeof id !== "string") {
    return { ok: false, fields: parsed.input, errors: { form: "Missing link id." } };
  }

  const link = await updateProfileLink(userId, id, parsed.input);
  if (!link) {
    return {
      ok: false,
      fields: parsed.input,
      errors: { form: "This link no longer exists. Refresh the page." },
    };
  }
  return { ok: true };
}

export async function deleteLink(linkId: string): Promise<ActionResult> {
  const { userId } = await auth();
  if (!userId) return { ok: false, error: SIGNED_OUT };
  if (typeof linkId !== "string") return { ok: false, error: "Invalid link id." };

  const deleted = await deleteLinkFromProfile(userId, linkId);
  return deleted ? { ok: true } : { ok: false, error: "That link was already deleted." };
}

export async function reorderLinks(linkIds: string[]): Promise<ActionResult> {
  const { userId } = await auth();
  if (!userId) return { ok: false, error: SIGNED_OUT };
  if (!Array.isArray(linkIds) || !linkIds.every((id) => typeof id === "string")) {
    return { ok: false, error: "Invalid link order." };
  }

  const links = await reorderProfileLinks(userId, linkIds);
  return links
    ? { ok: true }
    : { ok: false, error: "Your links changed in the meantime. Try again." };
}

function parseLinkInput(
  formData: FormData,
): { ok: true; input: LinkInput } | (LinkFormState & { ok: false }) {
  const rawTitle = formData.get("title");
  const rawUrl = formData.get("url");
  const title = typeof rawTitle === "string" ? rawTitle.trim() : "";
  const url = typeof rawUrl === "string" ? rawUrl.trim() : "";
  const errors: NonNullable<LinkFormState["errors"]> = {};

  if (!title) errors.title = "Enter a title.";
  else if (title.length > MAX_TITLE_LENGTH) {
    errors.title = `Keep the title under ${MAX_TITLE_LENGTH} characters.`;
  }

  const normalizedUrl = normalizeUrl(url);
  if (!url) errors.url = "Enter a URL.";
  else if (!normalizedUrl) errors.url = "Enter a valid http(s) URL, like https://example.com.";

  if (errors.title || errors.url || !normalizedUrl) {
    return { ok: false, fields: { title, url }, errors };
  }
  return { ok: true, input: { title, url: normalizedUrl } };
}

/**
 * Accepts `example.com` as `https://example.com`. Rejects anything but http(s):
 * links render as `<a href>` on the public page, so `javascript:` and `data:`
 * must never get through.
 */
function normalizeUrl(value: string): string | null {
  if (!value || value.length > MAX_URL_LENGTH) return null;
  const withScheme = /^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (!url.hostname.includes(".") && url.hostname !== "localhost") return null;
  return url.href;
}
