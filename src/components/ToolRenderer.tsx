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
  passport: dynamic(() => import("@/tools/PassportPhoto"), { ssr: false, loading: Loading }),
  "form-photo": dynamic(() => import("@/tools/FormPhoto"), { ssr: false, loading: Loading }),
  blur: dynamic(() => import("@/tools/BlurPixelate"), { ssr: false, loading: Loading }),
  round: dynamic(() => import("@/tools/RoundCorners"), { ssr: false, loading: Loading }),
  exif: dynamic(() => import("@/tools/RemoveExif"), { ssr: false, loading: Loading }),
  color: dynamic(() => import("@/tools/ColorPicker"), { ssr: false, loading: Loading }),
  "bg-remove": dynamic(() => import("@/tools/BackgroundRemover"), { ssr: false, loading: Loading }),
  "img-pdf": dynamic(() => import("@/tools/ImagesToPdf"), { ssr: false, loading: Loading }),
  "pdf-img": dynamic(() => import("@/tools/PdfToImages"), { ssr: false, loading: Loading }),
  batch: dynamic(() => import("@/tools/BatchProcess"), { ssr: false, loading: Loading }),
  collage: dynamic(() => import("@/tools/Collage"), { ssr: false, loading: Loading }),
  text: dynamic(() => import("@/tools/AddText"), { ssr: false, loading: Loading }),
  base64: dynamic(() => import("@/tools/Base64"), { ssr: false, loading: Loading }),
  favicon: dynamic(() => import("@/tools/Favicon"), { ssr: false, loading: Loading }),
  qr: dynamic(() => import("@/tools/QrCode"), { ssr: false, loading: Loading }),
  media: dynamic(() => import("@/tools/MediaTool"), { ssr: false, loading: Loading }),
  "video-frame": dynamic(() => import("@/tools/VideoFrame"), { ssr: false, loading: Loading }),
  recorder: dynamic(() => import("@/tools/VoiceRecorder"), { ssr: false, loading: Loading }),
};

export default function ToolRenderer({ component, preset }: { component: ToolComponent; preset?: string }) {
  const C = map[component];
  return <C preset={preset} />;
}
