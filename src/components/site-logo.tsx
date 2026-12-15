import Link from "next/link";

/** App logo: a chain-link mark plus the name. Links home. */
export function SiteLogo({
  className = "",
  wordmarkClassName = "",
}: {
  className?: string;
  /** Extra classes for the name, e.g. to hide it on very narrow screens. */
  wordmarkClassName?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="Linktree Clone home"
      className={`inline-flex shrink-0 items-center gap-1.5 text-lg font-extrabold tracking-tight ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="size-6"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.75}
        strokeLinecap="round"
      >
        <path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" />
        <path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />
      </svg>
      <span className={wordmarkClassName}>Linktree Clone</span>
    </Link>
  );
}
