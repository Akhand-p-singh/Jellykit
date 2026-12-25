"use client";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { ToolFrame } from "@/components/ToolFrame";
import { Workspace } from "@/components/Workspace";
import { Button } from "@/components/ui";
import type { Loaded } from "@/lib/image";

export default function ColorPicker() {
  return <ToolFrame>{(img, reset) => <Inner key={img.url} img={img} onReset={reset} />}</ToolFrame>;
}

function toRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
}

function Inner({ img, onReset }: { img: Loaded; onReset: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [colors, setColors] = useState<string[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    c.width = img.width;
    c.height = img.height;
    c.getContext("2d", { willReadFrequently: true })!.drawImage(img.img, 0, 0);
  }, [img]);

  function pick(e: MouseEvent<HTMLCanvasElement>) {
    const c = e.currentTarget;
    const b = c.getBoundingClientRect();
    const x = Math.min(c.width - 1, Math.max(0, Math.floor(((e.clientX - b.left) * c.width) / b.width)));
    const y = Math.min(c.height - 1, Math.max(0, Math.floor(((e.clientY - b.top) * c.height) / b.height)));
    const d = c.getContext("2d", { willReadFrequently: true })!.getImageData(x, y, 1, 1).data;
    const hex = "#" + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, "0")).join("");
    setColors((list) => [hex, ...list.filter((v) => v !== hex)].slice(0, 8));
    setCopied(null);
  }

  function copy(hex: string) {
    navigator.clipboard.writeText(hex).then(() => setCopied(hex)).catch(() => {});
  }

  return (
    <Workspace img={img} onReset={onReset}
      preview={<canvas ref={ref} onClick={pick} className="h-auto max-h-[70vh] w-auto max-w-full cursor-crosshair" />}>
      <p className="text-sm text-zinc-500">Click anywhere on the image to pick that color.</p>
      {colors.length === 0 && <p className="text-sm">No colors picked yet.</p>}
      <div className="space-y-2">
        {colors.map((hex) => (
          <div key={hex} className="flex items-center gap-3">
            <span className="h-10 w-10 shrink-0 rounded-lg border border-zinc-300 dark:border-zinc-700" style={{ background: hex }} />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-mono font-semibold uppercase">{hex}</p>
              <p className="font-mono text-xs text-zinc-500">{toRgb(hex)}</p>
            </div>
            <Button variant="ghost" onClick={() => copy(hex)}>{copied === hex ? "Copied" : "Copy"}</Button>
          </div>
        ))}
      </div>
    </Workspace>
  );
}
