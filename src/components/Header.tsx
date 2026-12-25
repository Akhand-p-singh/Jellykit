import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import { site } from "@/lib/site";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-linear-to-br from-violet-600 to-fuchsia-500 text-white">
            {site.name[0]}
          </span>
          {site.name}
        </Link>
        <nav className="flex items-center gap-2">
          <Link href="/#tools"
            className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800">
            All tools
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
