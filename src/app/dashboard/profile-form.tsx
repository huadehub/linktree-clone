"use client";

import { useActionState, useState } from "react";
import type { ProfileEdit } from "@/lib/profiles";
import { saveProfile, type FormState } from "./actions";

type Row = { key: number; title: string; url: string };

const inputClass =
  "w-full rounded-lg bg-white px-3 py-2 ring-1 ring-zinc-300 outline-none focus:ring-2 focus:ring-zinc-900 dark:bg-zinc-900 dark:ring-zinc-700 dark:focus:ring-white";

export function ProfileForm({ profile }: { profile: ProfileEdit }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(saveProfile, {});
  const [rows, setRows] = useState<Row[]>(() =>
    profile.links.map((l, i) => ({ key: i, title: l.title, url: l.url })),
  );
  const [nextKey, setNextKey] = useState(profile.links.length);
  // Controlled so React's reset-after-action doesn't revert what was just saved.
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio);

  const addRow = () => {
    setRows((r) => [...r, { key: nextKey, title: "", url: "" }]);
    setNextKey((k) => k + 1);
  };
  const updateRow = (key: number, patch: Partial<Row>) =>
    setRows((r) => r.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  const removeRow = (key: number) => setRows((r) => r.filter((row) => row.key !== key));
  const move = (index: number, delta: number) =>
    setRows((r) => {
      const to = index + delta;
      if (to < 0 || to >= r.length) return r;
      const copy = [...r];
      [copy[index], copy[to]] = [copy[to], copy[index]];
      return copy;
    });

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

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-sm font-medium">Links</legend>
        {rows.length === 0 && <p className="text-sm text-zinc-500">No links yet.</p>}
        {rows.map((row, i) => (
          <div key={row.key} className="flex flex-col gap-2 rounded-xl p-3 ring-1 ring-zinc-200 dark:ring-zinc-800">
            <input
              name="linkTitle"
              aria-label={`Link ${i + 1} title`}
              placeholder="Title"
              maxLength={60}
              value={row.title}
              onChange={(e) => updateRow(row.key, { title: e.target.value })}
              className={inputClass}
            />
            <input
              name="linkUrl"
              type="url"
              aria-label={`Link ${i + 1} URL`}
              placeholder="https://…"
              value={row.url}
              onChange={(e) => updateRow(row.key, { url: e.target.value })}
              className={inputClass}
            />
            <div className="flex gap-2 text-sm">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="hover:underline disabled:opacity-30">
                Up
              </button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} className="hover:underline disabled:opacity-30">
                Down
              </button>
              <button type="button" onClick={() => removeRow(row.key)} className="ml-auto text-red-600 hover:underline">
                Remove
              </button>
            </div>
          </div>
        ))}
        <button type="button" onClick={addRow} className="self-start text-sm font-medium hover:underline">
          + Add link
        </button>
      </fieldset>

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
