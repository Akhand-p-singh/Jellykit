import Link from "next/link";
import ToolGrid from "@/components/ToolGrid";
import { tools, categories } from "@/lib/tools";

export default function Home() {
  const popular = tools.filter((t) => t.hidden);
  return (
    <div className="space-y-10">
      <section className="py-6 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Free image tools,{" "}
          <span className="bg-linear-to-r from-violet-600 to-fuchsia-500 bg-clip-text text-transparent">right in your browser</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
          Resize to KB, compress, crop, convert and edit images. No uploads, no sign-up, no watermark.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {popular.map((t) => (
            <Link key={t.slug} href={`/${t.slug}`}
              className="rounded-full border border-zinc-300 px-3 py-1 text-sm hover:border-violet-500 hover:text-violet-600 dark:border-zinc-700">
              {t.name}
            </Link>
          ))}
        </div>
      </section>
      <section id="tools" className="scroll-mt-24">
        <ToolGrid tools={tools} categories={categories} />
      </section>
    </div>
  );
}
