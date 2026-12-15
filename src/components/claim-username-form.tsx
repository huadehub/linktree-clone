import Form from "next/form";

/**
 * "Claim your username" box for the home page. Submits as a GET to
 * /dashboard?username=…, where the claim form starts pre-filled (signed-out
 * visitors go through sign-in first). The dashboard does the real validation.
 */
export function ClaimUsernameForm({
  id,
  buttonClassName,
}: {
  /** Unique per page, so each form's label points at its own input. */
  id: string;
  buttonClassName: string;
}) {
  return (
    <Form action="/dashboard" className="flex w-full max-w-xl flex-col gap-3 sm:flex-row">
      <label
        htmlFor={id}
        className="flex flex-1 cursor-text items-center rounded-xl bg-white px-4 text-zinc-900 ring-2 ring-transparent transition focus-within:ring-zinc-900"
      >
        <span className="text-zinc-500 select-none">linktree-clone/</span>
        <input
          id={id}
          name="username"
          required
          minLength={3}
          maxLength={30}
          pattern="[a-zA-Z0-9][a-zA-Z0-9\-]{1,28}[a-zA-Z0-9]"
          title="3–30 letters, numbers or dashes"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="yourname"
          aria-label="Username"
          className="min-w-0 flex-1 bg-transparent py-4 font-medium outline-none placeholder:text-zinc-400"
        />
      </label>
      <button
        type="submit"
        className={`rounded-full px-7 py-4 font-semibold whitespace-nowrap transition active:scale-[0.98] ${buttonClassName}`}
      >
        Claim your page
      </button>
    </Form>
  );
}
