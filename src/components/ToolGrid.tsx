"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Tool } from "@/lib/tools";
import { inputCls } from "./ui";

export default function ToolGrid({ tools, categories }: { tools: Tool[]; categories: string[] }) {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return tools.filter((t) => !t.hidden);
    return tools.filter((t) => `${t.name} ${t.short}`.toLowerCase().includes(s));
  }, [q, tools]);

  return (
    <div className="space-y-8">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tools… e.g. 20kb, crop, heic"
        className={`${inputCls} h-12 max-w-md text-base`} />
      {categories.map((cat) => {
        const items = list.filter((t) => t.category === cat);
        if (!items.length) return null;
        return (
          <section key={cat}>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-500">{cat}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((t) => (
                <Link key={t.slug} href={`/${t.slug}`}
                  className="group rounded-2xl border border-zinc-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-violet-400 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="text-2xl">{t.icon}</div>
                  <h3 className="mt-3 font-semibold group-hover:text-violet-600">{t.name}</h3>
                  <p className="mt-1 text-sm text-zinc-500">{t.short}</p>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
      {!list.length && <p className="text-zinc-500">No tools match “{q}”.</p>}
    </div>
  );
}
