import Link from "next/link";
import { AuthNav } from "./auth-nav";

/**
 * The app's navbar (home, dashboard, sign-in/up). Public profile pages don't
 * use it: they belong to their owner.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200/70 bg-background/80 backdrop-blur dark:border-zinc-800/70">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-4 px-4">
        <Link href="/" aria-label="Linktree Clone home" className="flex shrink-0 items-center gap-2 font-semibold tracking-tight">
          <span
            aria-hidden
            className="grid size-7 place-items-center rounded-lg bg-zinc-900 text-xs text-white dark:bg-white dark:text-zinc-900"
          >
            LC
          </span>
          {/* Logo only on the narrowest phones, so the CTAs keep one line. */}
          <span className="hidden min-[360px]:inline">Linktree Clone</span>
        </Link>
        <AuthNav />
      </div>
    </header>
  );
}
