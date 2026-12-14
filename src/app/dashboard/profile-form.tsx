"use client";

import { useActionState, useState } from "react";
import type { ProfileEdit } from "@/lib/profiles";
import { saveProfile, type FormState } from "./actions";

const inputClass =
  "w-full rounded-lg bg-white px-3 py-2 ring-1 ring-zinc-300 outline-none focus:ring-2 focus:ring-zinc-900 dark:bg-zinc-900 dark:ring-zinc-700 dark:focus:ring-white";

export function ProfileForm({ profile }: { profile: ProfileEdit }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(saveProfile, {});
  // Controlled so React's reset-after-action doesn't revert what was just saved.
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio);

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <label className="flex flex-col gap-1 text-sm font-medium">
        Name
        <input name="name" required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Bio
        <textarea name="bio" maxLength={160} rows={2} value={bio} onChange={(e) => setBio(e.target.value)} className={inputClass} />
      </label>

      <div className="flex items-center gap-3">
        <button
          disabled={pending}
          className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {pending ? "Saving…" : "Save"}
        </button>
        {state.error && <p className="text-sm text-red-600">{state.error}</p>}
        {state.saved && !pending && <p className="text-sm text-green-700 dark:text-green-400">Saved.</p>}
      </div>
    </form>
  );
}
