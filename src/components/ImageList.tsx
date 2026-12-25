"use client";
import { useState, type ReactNode } from "react";
import { FileDrop } from "./FileDrop";
import { Panel } from "./ui";
import { loadImageFile, type Loaded } from "@/lib/image";

export function useImageList() {
  const [items, setItems] = useState<Loaded[]>([]);
  const [loading, setLoading] = useState(false);

  async function add(files: File[]) {
    setLoading(true);
    const ok: Loaded[] = [];
    for (const f of files) {
      try { ok.push(await loadImageFile(f)); } catch { /* skip files that aren't images */ }
    }
    setItems((l) => [...l, ...ok]);
    setLoading(false);
  }

  function remove(i: number) {
    URL.revokeObjectURL(items[i].url);
    setItems((l) => l.filter((_, j) => j !== i));
  }

  function move(i: number, d: number) {
    setItems((l) => {
      const j = i + d;
      if (j < 0 || j >= l.length) return l;
      const n = [...l];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  }

  function clear() {
    items.forEach((it) => URL.revokeObjectURL(it.url));
    setItems([]);
  }

  return { items, loading, add, remove, move, clear };
}

export type ImageListState = ReturnType<typeof useImageList>;

export function ImageList({ list }: { list: ImageListState }) {
  return (
    <div className="space-y-4">
      <FileDrop accept="image/*,.heic,.heif" multiple
        label={list.loading ? "Opening images…" : "Drop images here or click to choose"}
        hint="You can pick several at once, and add more later."
        onFiles={list.add} />
      {list.items.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {list.items.map((it, i) => (
            <div key={it.url} className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700">
              <img src={it.url} alt={it.file.name} className="h-24 w-full object-cover" />
              <div className="flex items-center justify-between px-1 py-1 text-xs">
                <button type="button" aria-label="Move left" disabled={i === 0} onClick={() => list.move(i, -1)} className="px-2 py-1 disabled:opacity-30">←</button>
                <span className="text-zinc-500">{i + 1}</span>
                <button type="button" aria-label="Move right" disabled={i === list.items.length - 1} onClick={() => list.move(i, 1)} className="px-2 py-1 disabled:opacity-30">→</button>
                <button type="button" aria-label="Remove" onClick={() => list.remove(i)} className="px-2 py-1 text-red-500">✕</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function MultiLayout({ list, extra, children }: { list: ImageListState; extra?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <Panel className="space-y-4">
        <ImageList list={list} />
        {extra}
      </Panel>
      <Panel className="space-y-5 self-start">{children}</Panel>
    </div>
  );
}
