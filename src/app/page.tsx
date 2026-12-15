import Image from "next/image";
import Link from "next/link";
import { ClaimUsernameForm } from "@/components/claim-username-form";
import { LandingNav } from "@/components/landing-nav";
import { PhonePreview } from "@/components/phone-preview";
import { SiteLogo } from "@/components/site-logo";
import { getAllUsernames, getProfile } from "@/lib/profiles";
import { getTheme, themeIds, themes } from "@/lib/themes";

const steps = [
  {
    title: "Claim your username",
    body: "Sign up and pick the name that goes after the slash. That's your page's address.",
  },
  {
    title: "Add your links",
    body: "Drop in your shop, your latest video, your portfolio. Edit, delete and reorder them any time.",
  },
  {
    title: "Put it in your bio",
    body: "Paste one link into every profile you have. Changes show up on your page right away.",
  },
];

const faqs = [
  {
    q: "What is a link-in-bio page?",
    a: "Most social apps give you room for a single link. A link-in-bio page is one simple page that holds all of them, so that one link can send people anywhere you want.",
  },
  {
    q: "How do I get my own page?",
    a: "Sign up, claim a username, then add your name, bio and links from the dashboard. Your page is live at linktree-clone/yourname as soon as you claim it.",
  },
  {
    q: "Can I change or reorder my links later?",
    a: "Yes. Add, edit, delete and move links up or down from the dashboard whenever you like.",
  },
  {
    q: "Which usernames can I use?",
    a: "3–30 characters: lowercase letters, numbers and dashes, not starting or ending with a dash. A few names that clash with the app's own pages (like dashboard) are reserved.",
  },
  {
    q: "Is my page saved for good?",
    a: "Not yet. This is a demo, so pages are kept in memory and reset when the server restarts. A real database is on the way.",
  },
];

export default async function Home() {
  const usernames = await getAllUsernames();
  const profiles = (await Promise.all(usernames.map((u) => getProfile(u)))).filter(
    (p) => p !== null,
  );
  // Prefer the built-in demo pages for the showcase; fall back to anyone.
  const demos = profiles.filter((p) => p.ownerId === null);
  const showcase = (demos.length > 0 ? demos : profiles).slice(0, 3);
  const [front, ...back] = showcase;

  return (
    <>
      <LandingNav />

      <main className="flex flex-1 flex-col">
        {/* Hero */}
        <section className="bg-[#254f1a] pt-32 pb-20 text-[#d2e823] sm:pt-40 lg:pb-28">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 lg:grid-cols-[1.15fr_1fr]">
            <div className="flex flex-col items-start gap-7">
              <h1 className="text-[3.25rem] leading-[0.92] font-extrabold tracking-tighter sm:text-7xl lg:text-[5.5rem]">
                Your whole world. One&nbsp;link.
              </h1>
              <p className="max-w-lg text-lg font-medium text-[#d2e823]/90 sm:text-xl">
                Put your shop, your posts, your podcast and everything else you share on one
                page that lives in your bio. Free to set up in under a minute.
              </p>
              <ClaimUsernameForm
                id="claim-hero"
                buttonClassName="bg-[#e9c0e9] text-zinc-900 hover:bg-[#f2d4f2]"
              />
            </div>

            {front && (
              <div className="relative flex h-[540px] items-center justify-center">
                {/* Side phones: tilted behind the front one, hidden on small screens. */}
                {back[0] && (
                  <div className="absolute hidden -translate-x-30 translate-y-6 scale-90 -rotate-8 sm:block">
                    <PhonePreview profile={back[0]} />
                  </div>
                )}
                {back[1] && (
                  <div className="absolute hidden translate-x-30 translate-y-6 scale-90 rotate-8 sm:block">
                    <PhonePreview profile={back[1]} />
                  </div>
                )}
                <PhonePreview profile={front} className="relative z-10" />
              </div>
            )}
          </div>
        </section>

        {/* Looks */}
        <section id="looks" className="scroll-mt-24 bg-[#2665d6] py-20 text-[#d2e823] lg:py-28">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 lg:grid-cols-2">
            <div className="order-2 grid grid-cols-1 gap-4 sm:grid-cols-3 lg:order-1">
              {themeIds.map((id) => {
                const theme = themes[id];
                return (
                  <div
                    key={id}
                    className={`flex flex-col gap-3 rounded-3xl p-4 pt-5 shadow-xl shadow-black/20 ${theme.page}`}
                  >
                    <p className="text-center text-sm font-semibold">{theme.label}</p>
                    {["My shop", "New video", "Say hi"].map((label) => (
                      <span key={label} className={`${theme.link} min-h-10! py-2! text-xs`}>
                        {label}
                      </span>
                    ))}
                    <p className={`text-center text-xs ${theme.muted}`}>{theme.description}</p>
                  </div>
                );
              })}
            </div>
            <div className="order-1 flex flex-col gap-6 lg:order-2">
              <h2 className="text-5xl leading-[0.95] font-extrabold tracking-tighter sm:text-6xl">
                Looks good on every screen.
              </h2>
              <p className="max-w-lg text-lg font-medium text-[#d2e823]/90">
                Every page is built for phones first, with big tap-friendly buttons. Classic,
                Sunset and Retro each give your links a different personality.
              </p>
              <Link
                href="/sign-up"
                className="self-start rounded-full bg-[#d2e823] px-7 py-4 font-semibold text-zinc-900 transition hover:bg-[#e0f24a]"
              >
                Get started for free
              </Link>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="scroll-mt-24 bg-[#780016] py-20 text-[#e9c0e9] lg:py-28"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-12 px-6">
            <h2 className="max-w-3xl text-5xl leading-[0.95] font-extrabold tracking-tighter sm:text-6xl">
              Share one link. Send people anywhere.
            </h2>
            <ol className="grid gap-4 md:grid-cols-3">
              {steps.map((step, i) => (
                <li key={step.title} className="flex flex-col gap-4 rounded-3xl bg-white/8 p-7 ring-1 ring-white/10">
                  <span className="flex size-11 items-center justify-center rounded-full bg-[#e9c0e9] text-lg font-extrabold text-[#780016]">
                    {i + 1}
                  </span>
                  <h3 className="text-2xl font-bold tracking-tight">{step.title}</h3>
                  <p className="text-[#e9c0e9]/85">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Examples */}
        <section id="examples" className="scroll-mt-24 bg-[#f3f3f1] py-20 text-zinc-900 lg:py-28">
          <div className="mx-auto flex max-w-6xl flex-col gap-12 px-6">
            <div className="flex flex-col gap-4">
              <h2 className="text-5xl leading-[0.95] font-extrabold tracking-tighter sm:text-6xl">
                See real pages.
              </h2>
              <p className="max-w-lg text-lg font-medium text-zinc-600">
                These are live pages on this site. Tap one to see what your visitors will see.
              </p>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {profiles.map((profile) => (
                <li key={profile.username}>
                  <Link
                    href={`/${profile.username}`}
                    className="group flex items-center gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <Image
                      src={profile.avatarUrl}
                      alt=""
                      width={56}
                      height={56}
                      className="size-14 shrink-0 rounded-full"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{profile.name}</p>
                      <p className="truncate text-sm text-zinc-500">
                        /{profile.username} · {profile.links.length}{" "}
                        {profile.links.length === 1 ? "link" : "links"} ·{" "}
                        {getTheme(profile.theme).label}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="text-xl text-zinc-400 transition group-hover:translate-x-1 group-hover:text-zinc-900"
                    >
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 bg-[#e9c0e9] py-20 text-[#502274] lg:py-28">
          <div className="mx-auto flex max-w-3xl flex-col gap-10 px-6">
            <h2 className="text-center text-5xl leading-[0.95] font-extrabold tracking-tighter sm:text-6xl">
              Questions? Answered.
            </h2>
            <div className="flex flex-col gap-3">
              {faqs.map((faq) => (
                <details
                  key={faq.q}
                  className="group rounded-2xl bg-[#f6dcf6] px-6 open:pb-5 [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-bold">
                    {faq.q}
                    <span
                      aria-hidden="true"
                      className="text-2xl leading-none transition group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="text-[#502274]/85">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA + footer */}
        <section className="bg-[#502274] px-3 pt-20 pb-3 text-[#e9c0e9] sm:px-6 sm:pb-6 lg:pt-28">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-8 px-3 pb-20 text-center lg:pb-28">
            <h2 className="text-5xl leading-[0.95] font-extrabold tracking-tighter sm:text-6xl">
              Start with one link.
            </h2>
            <ClaimUsernameForm
              id="claim-footer"
              buttonClassName="bg-[#d2e823] text-zinc-900 hover:bg-[#e0f24a]"
            />
          </div>

          <footer className="mx-auto flex max-w-6xl flex-col gap-10 rounded-3xl bg-white p-8 text-zinc-900 sm:p-12">
            <div className="flex flex-col justify-between gap-10 sm:flex-row">
              <div className="flex flex-col gap-2">
                <SiteLogo />
                <p className="max-w-xs text-sm text-zinc-500">One page for all your links.</p>
              </div>
              <div className="grid grid-cols-2 gap-x-16 gap-y-2 text-sm">
                <p className="font-semibold">Product</p>
                <p className="font-semibold">Account</p>
                <a href="#examples" className="text-zinc-600 hover:text-zinc-900">
                  Examples
                </a>
                <Link href="/sign-up" className="text-zinc-600 hover:text-zinc-900">
                  Sign up
                </Link>
                <a href="#faq" className="text-zinc-600 hover:text-zinc-900">
                  FAQ
                </a>
                <Link href="/sign-in" className="text-zinc-600 hover:text-zinc-900">
                  Log in
                </Link>
                <a href="#how-it-works" className="text-zinc-600 hover:text-zinc-900">
                  How it works
                </a>
                <Link href="/dashboard" className="text-zinc-600 hover:text-zinc-900">
                  Dashboard
                </Link>
              </div>
            </div>
            <p className="border-t border-zinc-200 pt-6 text-xs text-zinc-500">
              A demo link-in-bio app built with Next.js. Not affiliated with Linktree.
            </p>
          </footer>
        </section>
      </main>
    </>
  );
}
