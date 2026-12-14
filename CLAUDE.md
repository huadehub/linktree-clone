# Linktree Clone

A "link in bio" app: each user gets a public page at `/<username>` with their name, avatar and a list of links, and edits their links at `/dashboard`.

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
    dashboard/
      page.tsx              link editor page for the current user
      link-editor.tsx       client UI: add, edit, delete, reorder (optimistic)
      actions.ts            Server Actions: validate input, mutate, updateTag
  lib/
    profiles.ts             Profile/ProfileLink types + fake data + reads and link mutations
    current-user.ts         getCurrentUsername(): hard-coded "ada" until auth exists
public/
  avatars/                  placeholder avatar SVGs for the fake profiles
```

## Conventions

- **Data access goes through `src/lib/profiles.ts`.** Pages only call `getProfile(username)` and `getAllUsernames()`; Server Actions call `addLink` / `updateLink` / `deleteLink` / `reorderLinks`. The data is hard-coded and mutated in memory for now. When a real database is added, replace those function bodies and keep the signatures.
- **Mutations are Server Actions** (`src/app/dashboard/actions.ts`). They get the user from `getCurrentUsername()`, never from the client, validate every input (link URLs must be http(s)), then call `updateTag(profileTag(username))` so the dashboard and the public page show the change. `getProfile` tags its cache entry with `profileTag(username)`.
- Data functions use `"use cache"` so the profile pages prerender. `generateStaticParams` prerenders the known usernames at build time; any other username renders on request.
- Page props are typed with the generated global helpers: `PageProps<"/[username]">`, `LayoutProps<"/">`.
- Avatars use `next/image`. Remote avatar hosts must be added to `images.remotePatterns` in `next.config.ts`.
- Profile links open in a new tab with `rel="noopener noreferrer"`.

## Known behavior

- **There is no auth yet.** `/dashboard` always edits `ada`, and anyone who can reach the site can call the link actions. Add auth in `src/lib/current-user.ts` before storing real data.
- **Dashboard edits live in server memory.** They reset when the server restarts or redeploys, and on Vercel they aren't shared between function instances, so a reload can show an older list. This goes away once `profiles.ts` talks to a database.

- An unknown username (`/nobody`) renders the not-found UI with a `noindex` robots tag. On Vercel it returns a **404**. Locally under `next start` it returns **200**, because with Cache Components the static shell is streamed before `notFound()` runs. Don't "fix" the local 200; it only matters if the app is self-hosted, in which case check the username in `src/proxy.ts` and return a 404 there (see `node_modules/next/dist/docs/app/api-reference/file-conventions/loading.md`, "Status codes").
- `next dev` / `next build` may rewrite the managed blocks in `AGENTS.md`. Commit those changes rather than reverting them.
