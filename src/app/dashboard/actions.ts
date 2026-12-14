"use server";

import { updateTag } from "next/cache";
import { getCurrentUsername } from "@/lib/current-user";
import {
  addLink as addLinkToProfile,
  deleteLink as deleteLinkFromProfile,
  getProfile,
  profileTag,
  reorderLinks as reorderProfileLinks,
  updateLink as updateProfileLink,
  type LinkInput,
} from "@/lib/profiles";

// Server Actions are public POST endpoints: every input here is untrusted.
// The user is always derived on the server, never taken from the client.

const MAX_TITLE_LENGTH = 100;
const MAX_URL_LENGTH = 2048;
const MAX_LINKS = 50;

export type LinkFormState = {
  ok: boolean;
  /** The submitted values, so the form keeps them after a failed submit. */
  fields?: LinkInput;
  errors?: { title?: string; url?: string; form?: string };
};

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function addLink(
  _prev: LinkFormState,
  formData: FormData,
): Promise<LinkFormState> {
  const username = await getCurrentUsername();
  const parsed = parseLinkInput(formData);
  if (!parsed.ok) return parsed;

  const profile = await getProfile(username);
  if (profile && profile.links.length >= MAX_LINKS) {
    return {
      ok: false,
      fields: parsed.input,
      errors: { form: `You can have up to ${MAX_LINKS} links.` },
    };
  }

  const link = await addLinkToProfile(username, parsed.input);
  if (!link) return { ok: false, fields: parsed.input, errors: { form: "Profile not found." } };

  updateTag(profileTag(username));
  return { ok: true };
}

export async function updateLink(
  _prev: LinkFormState,
  formData: FormData,
): Promise<LinkFormState> {
  const username = await getCurrentUsername();
  const id = formData.get("id");
  const parsed = parseLinkInput(formData);
  if (!parsed.ok) return parsed;
  if (typeof id !== "string") {
    return { ok: false, fields: parsed.input, errors: { form: "Missing link id." } };
  }

  const link = await updateProfileLink(username, id, parsed.input);
  if (!link) {
    return {
      ok: false,
      fields: parsed.input,
      errors: { form: "This link no longer exists. Refresh the page." },
    };
  }

  updateTag(profileTag(username));
  return { ok: true };
}

export async function deleteLink(linkId: string): Promise<ActionResult> {
  const username = await getCurrentUsername();
  if (typeof linkId !== "string") return { ok: false, error: "Invalid link id." };

  const deleted = await deleteLinkFromProfile(username, linkId);
  // Refresh even on failure so the page drops a link that was already gone.
  updateTag(profileTag(username));
  return deleted ? { ok: true } : { ok: false, error: "That link was already deleted." };
}

export async function reorderLinks(linkIds: string[]): Promise<ActionResult> {
  const username = await getCurrentUsername();
  if (!Array.isArray(linkIds) || !linkIds.every((id) => typeof id === "string")) {
    return { ok: false, error: "Invalid link order." };
  }

  const links = await reorderProfileLinks(username, linkIds);
  updateTag(profileTag(username));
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

/** Accepts `example.com` as `https://example.com`. Rejects anything but http(s). */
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
