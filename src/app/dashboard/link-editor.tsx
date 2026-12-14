"use client";

import {
  useActionState,
  useEffect,
  useId,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";
import type { ComponentProps } from "react";
import type { ProfileLink } from "@/lib/profiles";
import {
  addLink,
  deleteLink,
  reorderLinks,
  updateLink,
  type ActionResult,
  type LinkFormState,
} from "./actions";

type Direction = "up" | "down";

// Optimistic changes carry the final state (not a delta), so re-applying them
// on top of fresh server data is harmless.
type OptimisticChange = { type: "delete"; id: string } | { type: "reorder"; ids: string[] };

function applyChange(links: ProfileLink[], change: OptimisticChange): ProfileLink[] {
  if (change.type === "delete") return links.filter((l) => l.id !== change.id);
  const byId = new Map(links.map((l) => [l.id, l]));
  return change.ids.flatMap((id) => byId.get(id) ?? []);
}

export function LinkEditor({ links }: { links: ProfileLink[] }) {
  const [optimisticLinks, applyOptimistic] = useOptimistic(links, applyChange);
  const [isSaving, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const pendingFocus = useRef<{ id: string; direction: Direction } | null>(null);

  function run(change: OptimisticChange, action: () => Promise<ActionResult>) {
    setError(null);
    startTransition(async () => {
      applyOptimistic(change);
      try {
        const result = await action();
        if (!result.ok) setError(result.error);
      } catch {
        setError("Couldn't save your change. Refresh the page and try again.");
      }
    });
  }

  function move(id: string, direction: Direction) {
    const ids = optimisticLinks.map((l) => l.id);
    const from = ids.indexOf(id);
    const to = direction === "up" ? from - 1 : from + 1;
    if (from === -1 || to < 0 || to >= ids.length) return;
    [ids[from], ids[to]] = [ids[to], ids[from]];
    pendingFocus.current = { id, direction };
    run({ type: "reorder", ids }, () => reorderLinks(ids));
  }

  function remove(id: string) {
    run({ type: "delete", id }, () => deleteLink(id));
  }

  // Moving a row can drop keyboard focus; put it back on the button that was
  // pressed, or the opposite one if the row hit the top or bottom.
  useEffect(() => {
    const target = pendingFocus.current;
    if (!target || !listRef.current) return;
    pendingFocus.current = null;
    const button = (direction: Direction) =>
      listRef.current?.querySelector<HTMLButtonElement>(
        `[data-link-id="${CSS.escape(target.id)}"] [data-move="${direction}"]`,
      );
    const preferred = button(target.direction);
    const fallback = button(target.direction === "up" ? "down" : "up");
    (preferred && !preferred.disabled ? preferred : fallback)?.focus();
  }, [optimisticLinks]);

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="add-link-heading" className={cardClass("p-5")}>
        <h2 id="add-link-heading" className="mb-4 font-semibold">
          Add a link
        </h2>
        <LinkForm />
      </section>

      <section aria-labelledby="links-heading" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 id="links-heading" className="font-semibold">
            Links <span className="font-normal text-zinc-500">({optimisticLinks.length})</span>
          </h2>
          <p aria-live="polite" className="text-sm text-zinc-500">
            {isSaving ? "Saving…" : ""}
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300"
          >
            {error}
          </p>
        )}

        {optimisticLinks.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-300 px-4 py-10 text-center text-sm text-zinc-500 dark:border-zinc-700">
            No links yet. Add your first one above.
          </p>
        ) : (
          <ul ref={listRef} className="flex flex-col gap-3">
            {optimisticLinks.map((link, index) => (
              <LinkRow
                key={link.id}
                link={link}
                isFirst={index === 0}
                isLast={index === optimisticLinks.length - 1}
                onMove={(direction) => move(link.id, direction)}
                onDelete={() => remove(link.id)}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function LinkRow({
  link,
  isFirst,
  isLast,
  onMove,
  onDelete,
}: {
  link: ProfileLink;
  isFirst: boolean;
  isLast: boolean;
  onMove: (direction: Direction) => void;
  onDelete: () => void;
}) {
  const [mode, setMode] = useState<"view" | "edit" | "confirm-delete">("view");
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);

  useEffect(() => {
    if (mode === "view" && returnFocus.current) {
      returnFocus.current = false;
      editButtonRef.current?.focus();
    }
  }, [mode]);

  function backToView() {
    returnFocus.current = true;
    setMode("view");
  }

  if (mode === "edit") {
    return (
      <li data-link-id={link.id} className={cardClass("p-5")}>
        <LinkForm link={link} onDone={backToView} onCancel={backToView} />
      </li>
    );
  }

  return (
    <li data-link-id={link.id} className={cardClass("flex items-center gap-2 p-2 pr-3")}>
      <div className="flex flex-col">
        <IconButton
          label={`Move “${link.title}” up`}
          data-move="up"
          disabled={isFirst}
          onClick={() => onMove("up")}
        >
          <path d="m5 12.5 5-5 5 5" />
        </IconButton>
        <IconButton
          label={`Move “${link.title}” down`}
          data-move="down"
          disabled={isLast}
          onClick={() => onMove("down")}
        >
          <path d="m5 7.5 5 5 5-5" />
        </IconButton>
      </div>

      <div className="min-w-0 flex-1 py-1">
        <p className="truncate font-medium">{link.title}</p>
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block truncate text-sm text-zinc-500 hover:underline dark:text-zinc-400"
        >
          {link.url}
        </a>
      </div>

      {mode === "confirm-delete" ? (
        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden text-sm text-zinc-600 sm:inline dark:text-zinc-400">
            Delete?
          </span>
          <button
            type="button"
            onClick={onDelete}
            className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
          >
            Delete
          </button>
          <button
            type="button"
            autoFocus
            onClick={() => setMode("view")}
            className={secondaryButtonClass}
          >
            Cancel
          </button>
        </div>
      ) : (
        <div className="flex shrink-0 items-center">
          <IconButton
            ref={editButtonRef}
            label={`Edit “${link.title}”`}
            onClick={() => setMode("edit")}
          >
            <path d="M13.5 3.5a2.1 2.1 0 0 1 3 3L7 16l-4 1 1-4Z" />
          </IconButton>
          <IconButton
            label={`Delete “${link.title}”`}
            onClick={() => setMode("confirm-delete")}
            className="hover:text-red-600"
          >
            <path d="M3.5 5.5h13M8 5.5V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M5.5 5.5l.8 10.6a1 1 0 0 0 1 .9h5.4a1 1 0 0 0 1-.9l.8-10.6" />
          </IconButton>
        </div>
      )}
    </li>
  );
}

const initialFormState: LinkFormState = { ok: true };

/** Adds a link, or edits `link` when given. */
function LinkForm({
  link,
  onDone,
  onCancel,
}: {
  link?: ProfileLink;
  onDone?: () => void;
  onCancel?: () => void;
}) {
  const id = useId();
  const [state, formAction, pending] = useActionState(
    async (prev: LinkFormState, formData: FormData) => {
      const result = await (link ? updateLink : addLink)(prev, formData);
      if (result.ok) onDone?.();
      return result;
    },
    initialFormState,
  );
  // React resets the form after each submit; these defaults keep what the user
  // typed when the server rejects it, and clear the add form on success.
  const title = state.fields?.title ?? link?.title ?? "";
  const url = state.fields?.url ?? link?.url ?? "";

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {link && <input type="hidden" name="id" value={link.id} />}
      <Field
        id={`${id}-title`}
        label="Title"
        name="title"
        defaultValue={title}
        placeholder="My portfolio"
        maxLength={100}
        autoFocus={Boolean(link)}
        error={state.errors?.title}
      />
      <Field
        id={`${id}-url`}
        label="URL"
        name="url"
        defaultValue={url}
        placeholder="https://example.com"
        inputMode="url"
        autoComplete="url"
        error={state.errors?.url}
      />
      {state.errors?.form && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.errors.form}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-60 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {pending ? "Saving…" : link ? "Save" : "Add link"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={secondaryButtonClass}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  ...input
}: { id: string; label: string; error?: string } & ComponentProps<"input">) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type="text"
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="rounded-lg border border-zinc-300 bg-white px-3 py-2 outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 aria-invalid:border-red-500 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-zinc-300 dark:focus:ring-white/10"
        {...input}
      />
      {error && (
        <p id={`${id}-error`} className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

function IconButton({
  label,
  className = "",
  children,
  ...button
}: { label: string } & ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid size-8 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 disabled:pointer-events-none disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 ${className}`}
      {...button}
    >
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="size-4"
      >
        {children}
      </svg>
    </button>
  );
}

const secondaryButtonClass =
  "rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-700 ring-1 ring-zinc-300 hover:bg-zinc-100 dark:text-zinc-300 dark:ring-zinc-700 dark:hover:bg-zinc-800";

function cardClass(extra: string) {
  return `rounded-xl bg-white shadow-sm ring-1 ring-black/5 dark:bg-zinc-900 dark:ring-white/10 ${extra}`;
}
