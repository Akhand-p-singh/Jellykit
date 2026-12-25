"use client";
import { useEffect, useState } from "react";
import { Button } from "./ui";
import { downloadBlob, formatBytes } from "@/lib/image";

export type Output = { blob: Blob; name: string; width: number; height: number };

export function useObjectUrl(blob: Blob | null) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!blob) { setUrl(null); return; }
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  return url;
}

export function ResultBox({ out, originalSize }: { out: Output; originalSize: number }) {
  const diff = Math.round((1 - out.blob.size / originalSize) * 100);
  return (
    <div className="space-y-2 rounded-xl bg-violet-50 p-4 dark:bg-violet-950/40">
      <div className="flex justify-between text-sm"><span className="text-zinc-500">New size</span><span className="font-semibold">{formatBytes(out.blob.size)}</span></div>
      <div className="flex justify-between text-sm"><span className="text-zinc-500">Dimensions</span><span>{out.width} × {out.height}</span></div>
      {diff !== 0 && (
        <p className={`text-sm font-medium ${diff > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-500"}`}>
          {diff > 0 ? `${diff}% smaller` : `${-diff}% larger`} than the original
        </p>
      )}
      <Button className="mt-1 w-full" onClick={() => downloadBlob(out.blob, out.name)}>⬇ Download</Button>
    </div>
  );
}
