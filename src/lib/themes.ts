// Profile page themes. Each theme sets the page colors and the link button
// style. Class strings are written out in full so Tailwind picks them up.

export const themeIds = ["classic", "sunset", "retro"] as const;

export type ThemeId = (typeof themeIds)[number];

export type Theme = {
  id: ThemeId;
  label: string;
  description: string;
  /** Page background and default text color. */
  page: string;
  /** Avatar shape plus its ring/border. */
  avatar: string;
  /** Secondary text (the @username line). */
  muted: string;
  /** Bio text. */
  bio: string;
  /** Link buttons. */
  link: string;
};

// Shared by every theme's link button: full width, centered, comfortable
// tap target, long titles wrap instead of overflowing.
const linkBase =
  "flex min-h-14 w-full items-center justify-center px-5 py-3 text-center font-medium break-words transition focus-visible:outline-2 focus-visible:outline-offset-2";

export const themes: Record<ThemeId, Theme> = {
  // Soft cards on a neutral gradient; follows the system light/dark setting.
  classic: {
    id: "classic",
    label: "Classic",
    description: "Neutral, rounded cards",
    page: "bg-gradient-to-b from-zinc-100 to-zinc-200 text-zinc-900 dark:from-zinc-900 dark:to-black dark:text-zinc-100",
    avatar: "rounded-full ring-4 ring-white shadow-md dark:ring-zinc-800",
    muted: "text-zinc-500 dark:text-zinc-400",
    bio: "text-zinc-700 dark:text-zinc-300",
    link: `${linkBase} rounded-xl bg-white shadow-sm ring-1 ring-black/5 outline-zinc-900 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 dark:bg-zinc-800 dark:ring-white/10 dark:outline-zinc-100`,
  },
  // Warm gradient with outlined, glassy pill buttons.
  sunset: {
    id: "sunset",
    label: "Sunset",
    description: "Warm gradient, outlined pills",
    page: "bg-gradient-to-br from-orange-500 via-rose-500 to-violet-700 text-white text-shadow-xs",
    avatar: "rounded-full ring-4 ring-white/70 shadow-lg",
    muted: "text-white/85",
    bio: "text-white/90",
    link: `${linkBase} rounded-full border-2 border-white/80 bg-white/10 text-white outline-white backdrop-blur-sm hover:bg-white hover:text-rose-600 hover:text-shadow-none active:scale-[0.98]`,
  },
  // Cream paper with square, hard-shadow buttons that "press" when tapped.
  retro: {
    id: "retro",
    label: "Retro",
    description: "Paper tones, bold square buttons",
    page: "bg-amber-50 text-zinc-900",
    avatar: "rounded-lg border-2 border-zinc-900 shadow-[4px_4px_0_0_#18181b]",
    muted: "text-zinc-600 font-mono",
    bio: "text-zinc-800",
    link: `${linkBase} rounded-none border-2 border-zinc-900 bg-yellow-300 font-semibold uppercase tracking-wide text-zinc-900 outline-zinc-900 shadow-[4px_4px_0_0_#18181b] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#18181b] active:translate-x-1 active:translate-y-1 active:shadow-none`,
  },
};

export const defaultThemeId: ThemeId = "classic";

export function getTheme(id: ThemeId | undefined): Theme {
  return themes[id ?? defaultThemeId] ?? themes[defaultThemeId];
}
