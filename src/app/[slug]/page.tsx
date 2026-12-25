import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ToolRenderer from "@/components/ToolRenderer";
import { tools, getTool, howTo } from "@/lib/tools";

export const dynamicParams = false;

export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const t = getTool(slug);
  if (!t) return {};
  return {
    title: `${t.name}: Free Online`,
    description: t.description,
    alternates: { canonical: `/${t.slug}` },
    openGraph: { title: t.name, description: t.description },
  };
}

export default async function ToolPage({ params }: Props) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  const related = tools
    .filter((t) => t.slug !== tool.slug && (t.component === tool.component || (t.category === tool.category && !t.hidden)))
    .slice(0, 8);

  return (
    <div className="space-y-8">
      <div>
        <nav className="mb-3 text-sm text-zinc-500">
          <Link href="/" className="hover:text-violet-600">Home</Link> / <span>{tool.category}</span>
        </nav>
        <h1 className="text-3xl font-bold tracking-tight">{tool.icon} {tool.name}</h1>
        <p className="mt-2 max-w-3xl text-zinc-600 dark:text-zinc-400">{tool.description}</p>
      </div>

      <ToolRenderer component={tool.component} preset={tool.preset} />

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-3 text-lg font-semibold">How to use</h2>
          <ol className="list-decimal space-y-2 pl-5 text-zinc-600 dark:text-zinc-400">
            {howTo[tool.component].map((s) => <li key={s}>{s}</li>)}
          </ol>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-3 text-lg font-semibold">Private by design</h2>
          <p className="text-zinc-600 dark:text-zinc-400">
            Your image is processed by your own browser. It is never uploaded to a server, so it stays on your device.
          </p>
        </div>
      </section>

      {related.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Related tools</h2>
          <div className="flex flex-wrap gap-2">
            {related.map((t) => (
              <Link key={t.slug} href={`/${t.slug}`}
                className="rounded-full border border-zinc-300 px-3 py-1 text-sm hover:border-violet-500 hover:text-violet-600 dark:border-zinc-700">
                {t.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
