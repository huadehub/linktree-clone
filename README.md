# linktree-clone

A "link in bio" app built with Next.js 16, TypeScript and Tailwind CSS v4.

```bash
npm install
npm run dev
```

Open http://localhost:3000 and try a demo profile, e.g. http://localhost:3000/ada. Sign in, then claim a username and edit your page at http://localhost:3000/dashboard.

Profiles live in memory in `src/lib/profiles.ts` for now, so dashboard edits reset when the server restarts.

## Sign-in (Clerk)

In development, `npm run dev` works without keys: Clerk runs in "keyless" mode and shows a prompt to claim the temporary app. To use your own Clerk app, put its keys in `.env.local`:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

`npm run build` and production need these keys.

## Deploy

Import the repo in [Vercel](https://vercel.com/new), then add Clerk from the Vercel Marketplace (`vercel integration add clerk`), which sets the two env vars, or add them by hand in the project settings.

See `CLAUDE.md` for the stack, project layout and conventions.
