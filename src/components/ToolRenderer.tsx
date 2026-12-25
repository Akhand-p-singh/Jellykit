"use client";
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { ToolComponent } from "@/lib/tools";

const Loading = () => <div className="h-72 animate-pulse rounded-2xl bg-zinc-200/70 dark:bg-zinc-800/70" />;

const map: Record<ToolComponent, ComponentType<{ preset?: string }>> = {
  "resize-kb": dynamic(() => import("@/tools/ResizeToKb"), { ssr: false, loading: Loading }),
  compress: dynamic(() => import("@/tools/Compressor"), { ssr: false, loading: Loading }),
  resize: dynamic(() => import("@/tools/Resizer"), { ssr: false, loading: Loading }),
  crop: dynamic(() => import("@/tools/Cropper"), { ssr: false, loading: Loading }),
  rotate: dynamic(() => import("@/tools/RotateFlip"), { ssr: false, loading: Loading }),
  convert: dynamic(() => import("@/tools/Converter"), { ssr: false, loading: Loading }),
  filters: dynamic(() => import("@/tools/Filters"), { ssr: false, loading: Loading }),
  watermark: dynamic(() => import("@/tools/Watermark"), { ssr: false, loading: Loading }),
};

export default function ToolRenderer({ component, preset }: { component: ToolComponent; preset?: string }) {
  const C = map[component];
  return <C preset={preset} />;
}
