import { AuthNav } from "./auth-nav";
import { SiteLogo } from "./site-logo";

/**
 * The app's navbar (dashboard, sign-in/up). The home page has its own
 * LandingNav, and public profile pages have none: they belong to their owner.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200/70 bg-background/80 backdrop-blur dark:border-zinc-800/70">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-4 px-4">
        {/* Logo only on the narrowest phones, so the CTAs keep one line. */}
        <SiteLogo className="text-base" wordmarkClassName="hidden min-[360px]:inline" />
        <AuthNav />
      </div>
    </header>
  );
}
