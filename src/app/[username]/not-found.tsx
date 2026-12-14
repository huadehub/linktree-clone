import Link from "next/link";

export default function ProfileNotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">This profile doesn&apos;t exist</h1>
      <p className="text-zinc-500 dark:text-zinc-400">
        Check the username and try again.
      </p>
      <Link href="/" className="font-medium underline underline-offset-4">
        Back home
      </Link>
    </main>
  );
}
