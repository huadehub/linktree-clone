"use client";

import { useActionState } from "react";
import { claimUsername, type FormState } from "./actions";

export function ClaimForm({ defaultUsername = "" }: { defaultUsername?: string }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(claimUsername, {});

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold">Claim your page</h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Pick the username for your public link page.
        </p>
      </div>
      <label className="flex items-center rounded-lg bg-white ring-1 ring-zinc-300 focus-within:ring-2 focus-within:ring-zinc-900 dark:bg-zinc-900 dark:ring-zinc-700 dark:focus-within:ring-white">
        <span className="pl-3 text-zinc-500">linktree-clone/</span>
        <input
          name="username"
          required
          minLength={3}
          maxLength={30}
          pattern="[a-z0-9][a-z0-9\-]{1,28}[a-z0-9]"
          title="3–30 lowercase letters, numbers or dashes"
          autoComplete="off"
          defaultValue={defaultUsername}
          className="flex-1 bg-transparent py-2 pr-3 outline-none"
          placeholder="yourname"
        />
      </label>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button
        disabled={pending}
        className="self-start rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {pending ? "Claiming…" : "Claim username"}
      </button>
    </form>
  );
}
