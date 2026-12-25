"use client";
import type { ReactNode } from "react";
import { Button, Panel } from "./ui";
import { formatBytes, type Loaded } from "@/lib/image";

export function Workspace({ img, onReset, preview, children }:
  { img: Loaded; onReset: () => void; preview: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <Panel className="checker flex min-h-[320px] items-center justify-center overflow-hidden">{preview}</Panel>
      <Panel className="space-y-5 self-start">
        <div className="flex items-center justify-between gap-3 text-sm">
          <div className="min-w-0">
            <p className="truncate font-medium">{img.file.name}</p>
            <p className="text-zinc-500">{img.width} × {img.height} · {formatBytes(img.file.size)}</p>
          </div>
          <Button variant="ghost" onClick={onReset}>Change</Button>
        </div>
        {img.downscaled && (
          <p className="rounded-lg bg-amber-50 p-2 text-xs text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
            This image was very large, so it was scaled to about 16 MP so it works on every device.
          </p>
        )}
        {children}
      </Panel>
    </div>
  );
}
