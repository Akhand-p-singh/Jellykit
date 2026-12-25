"use client";
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { ToolComponent } from "@/lib/tools";

const Loading = () => <div className="h-72 animate-pulse rounded-2xl bg-zinc-200/70 dark:bg-zinc-800/70" />;
const opts = { ssr: false, loading: Loading };

const map: Record<ToolComponent, ComponentType<{ preset?: string }>> = {
  "resize-kb": dynamic(() => import("@/tools/ResizeToKb"), opts),
  compress: dynamic(() => import("@/tools/Compressor"), opts),
  resize: dynamic(() => import("@/tools/Resizer"), opts),
  crop: dynamic(() => import("@/tools/Cropper"), opts),
  rotate: dynamic(() => import("@/tools/RotateFlip"), opts),
  convert: dynamic(() => import("@/tools/Converter"), opts),
  filters: dynamic(() => import("@/tools/Filters"), opts),
  watermark: dynamic(() => import("@/tools/Watermark"), opts),
};

export default function ToolRenderer({ component, preset }: { component: ToolComponent; preset?: string }) {
  const C = map[component];
  return <C preset={preset} />;
}
