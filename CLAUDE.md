# Linktree Clone

A "link in bio" app: each user gets a public page at `/<username>` with their name, avatar and a list of links. Users sign in with **Clerk** and edit their own page at `/dashboard`.

@AGENTS.md

## Stack

- **Next.js 16** (App Router, Turbopack) with **Cache Components** enabled (`cacheComponents: true` in `next.config.ts`).
  This version differs from older Next.js: `params` is a Promise, caching is opt-in via `"use cache"`, and `dynamicParams` / `export const dynamic` are not available. Check `node_modules/next/dist/docs/` before using an API you're unsure about.
- **React 19**, **TypeScript** (strict), path alias `@/*` → `src/*`.
- **Tailwind CSS v4**: configured in CSS (`src/app/globals.css`, `@import "tailwindcss"` + `@theme`). There is no `tailwind.config.js`.
- **ESLint** (flat config, `eslint-config-next`).
- **Clerk** (`@clerk/nextjs` v7) for sign-in. Env vars: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` (in `.env.local` locally; `vercel integration add clerk` provisions them on Vercel). Without them `npm run build` and production fail; `npm run dev` falls back to Clerk "keyless" mode with temporary keys in `.clerk/` (gitignored). Keyless is off when Clerk detects an automated environment (CI, AI agents); there, set the keys.
- **npm** is the package manager (`package-lock.json` is committed).
- Deploys to **Vercel**: import the repo in Vercel and add the Clerk env vars. `vercel.json` pins `"framework": "nextjs"` so the project builds as Next.js even if the dashboard preset is wrong (a preset of "Other" serves only `public/` and every page 404s).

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
    layout.tsx              root layout, fonts (Geist), site metadata, <ClerkProvider>
    globals.css             Tailwind entry + theme tokens (light/dark)
    page.tsx                marketing home page: hero + claim box, looks, how it works, examples, FAQ, footer
    [username]/
      page.tsx              public profile page (avatar, name, bio, links)
      not-found.tsx         shown for unknown usernames
    dashboard/
      page.tsx              signed-in owner's editor (claim a username, then edit name/bio and links)
      actions.ts            server actions: claimUsername, saveProfile, addLink/updateLink/deleteLink/reorderLinks (each re-checks auth())
      claim-form.tsx        client form for claiming a username
      profile-form.tsx      client form for editing name and bio
      link-editor.tsx       client UI for links: add, edit, delete, reorder (optimistic delete/reorder)
    sign-in/[[...sign-in]]/ Clerk <SignIn>
    sign-up/[[...sign-up]]/ Clerk <SignUp>
  components/
    site-header.tsx         navbar (SiteLogo + AuthNav) on dashboard, sign-in/up; not on home or public profiles
    auth-nav.tsx            client-side CTAs: Log in / Sign up free, or Dashboard + <UserButton>
    landing-nav.tsx         home page's floating pill nav (section links + the same CTAs, larger)
    claim-username-form.tsx home page "Claim your page" box: GET /dashboard?username=…, which pre-fills ClaimForm
    phone-preview.tsx       a profile rendered in its theme inside a phone frame
    site-logo.tsx           chain-link mark + wordmark linking home (used by both navs and the footer)
  lib/
    profiles.ts             Profile types + in-memory data + reads and owner-scoped writes
  proxy.ts                  clerkMiddleware (sessions + signInUrl); no route matching
public/
  avatars/                  placeholder avatar SVGs
```

## Conventions

- **Data access goes through `src/lib/profiles.ts`.** Pages call `getProfile(username)`, `getAllUsernames()` and `getProfileByOwner(userId)`; dashboard actions call `createProfile`, `updateOwnProfile` and the owner-scoped link writes `addLink` / `updateLink` / `deleteLink` / `reorderLinks`. The data is an in-memory array for now (demo profiles have `ownerId: null`; dashboard edits are lost on restart and aren't shared across Vercel instances). When a real database is added, replace those function bodies and keep the signatures.
- **Authorization is per resource, not in the proxy.** Don't use Clerk's `createRouteMatcher` (deprecated). Protected pages call `await auth.protect()` inside `<Suspense>` (signed-out visitors get a 200 with a streamed redirect to `/sign-in`), and every server action gets the user id from `auth()` itself and writes only the profile whose `ownerId` matches; never take a user id or username to edit from the form. Reads that depend on the session go behind `<Suspense>` (Cache Components).
- Writes in `profiles.ts` call `updateTag` on the `profile:<username>`, `owner:<userId>` and `usernames` tags that the cached reads set. Usernames that would collide with routes (`dashboard`, `sign-in`, …) are reserved in `profiles.ts`; add new top-level routes there too.
- Link URLs must be `http(s)` (validated in `actions.ts`; a bare `example.com` becomes `https://example.com`) because they render as `<a href>` on the public page.
- Data functions use `"use cache"` so the profile pages prerender. `generateStaticParams` prerenders the known usernames at build time; any other username renders on request.
- Page props are typed with the generated global helpers: `PageProps<"/[username]">`, `LayoutProps<"/">`.
- Avatars use `next/image`. Remote avatar hosts must be added to `images.remotePatterns` in `next.config.ts` (`img.clerk.com` is, for signed-up users' Clerk profile images).
- Clerk components that read the URL (`<SignIn>`, `<SignUp>`) must sit inside `<Suspense>` or the build fails. Prefer client-side Clerk components/hooks (`useAuth`) in shared UI so public pages stay static.
- Profile links open in a new tab with `rel="noopener noreferrer"`.

## Known behavior

- An unknown username (`/nobody`) renders the not-found UI with a `noindex` robots tag. On Vercel it returns a **404**. Locally under `next start` it returns **200**, because with Cache Components the static shell is streamed before `notFound()` runs. Don't "fix" the local 200; it only matters if the app is self-hosted, in which case check the username in `src/proxy.ts` (pass a callback to `clerkMiddleware`) and return a 404 there (see `node_modules/next/dist/docs/app/api-reference/file-conventions/loading.md`, "Status codes").
- `next dev` / `next build` may rewrite the managed blocks in `AGENTS.md`. Commit those changes rather than reverting them.
