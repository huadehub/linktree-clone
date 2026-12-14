# Linktree Clone

A "link in bio" app: each user gets a public page at `/<username>` with their name, avatar and a list of links.

@AGENTS.md

## Stack

- **Next.js 16** (App Router, Turbopack) with **Cache Components** enabled (`cacheComponents: true` in `next.config.ts`).
  This version differs from older Next.js: `params` is a Promise, caching is opt-in via `"use cache"`, and `dynamicParams` / `export const dynamic` are not available. Check `node_modules/next/dist/docs/` before using an API you're unsure about.
- **React 19**, **TypeScript** (strict), path alias `@/*` → `src/*`.
- **Tailwind CSS v4**: configured in CSS (`src/app/globals.css`, `@import "tailwindcss"` + `@theme`). There is no `tailwind.config.js`.
- **ESLint** (flat config, `eslint-config-next`).
- **npm** is the package manager (`package-lock.json` is committed).
- Deploys to **Vercel**: import the repo in Vercel, no env vars needed yet. `vercel.json` pins `"framework": "nextjs"` so the project builds as Next.js even if the dashboard preset is wrong (a preset of "Other" serves only `public/` and every page 404s).

## Commands

```bash
npm install       # install deps
npm run dev       # dev server at http://localhost:3000
npm run build     # production build (also generates route types and type-checks)
npm start         # serve the production build
npm run lint      # ESLint
npx tsc --noEmit  # type-check only (run `npm run build` or `npx next typegen` first so PageProps/LayoutProps exist)
```

Before calling work done, run `npm run lint` and `npm run build`.

## Layout

```
src/
  app/
    layout.tsx              root layout, fonts (Geist), site metadata
    globals.css             Tailwind entry + theme tokens (light/dark)
    page.tsx                home page, lists demo profiles
    [username]/
      page.tsx              public profile page (avatar, name, bio, links)
      not-found.tsx         shown for unknown usernames
  lib/
    profiles.ts             Profile/ProfileLink types + fake data + getProfile/getAllUsernames
public/
  avatars/                  placeholder avatar SVGs for the fake profiles
```

## Conventions

- **Data access goes through `src/lib/profiles.ts`.** Pages only call `getProfile(username)` and `getAllUsernames()`. The data is hard-coded for now. When a real database is added, replace those function bodies and keep the signatures.
- Data functions use `"use cache"` so the profile pages prerender. `generateStaticParams` prerenders the known usernames at build time; any other username renders on request.
- Page props are typed with the generated global helpers: `PageProps<"/[username]">`, `LayoutProps<"/">`.
- Avatars use `next/image`. Remote avatar hosts must be added to `images.remotePatterns` in `next.config.ts`.
- Profile links open in a new tab with `rel="noopener noreferrer"`.

## Known behavior

- An unknown username (`/nobody`) renders the not-found UI with a `noindex` robots tag. On Vercel it returns a **404**. Locally under `next start` it returns **200**, because with Cache Components the static shell is streamed before `notFound()` runs. Don't "fix" the local 200; it only matters if the app is self-hosted, in which case check the username in `src/proxy.ts` and return a 404 there (see `node_modules/next/dist/docs/app/api-reference/file-conventions/loading.md`, "Status codes").
- `next dev` / `next build` may rewrite the managed blocks in `AGENTS.md`. Commit those changes rather than reverting them.
