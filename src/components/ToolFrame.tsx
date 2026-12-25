"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { loadImageFile, type Loaded } from "@/lib/image";

export function ToolFrame({ children }: { children: (img: Loaded, reset: () => void) => ReactNode }) {
  const [img, setImg] = useState<Loaded | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const urlRef = useRef<string | null>(null);

  const load = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/") && !/\.hei[cf]$/i.test(file.name)) {
      setError("That file isn't an image.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const l = await loadImageFile(file);
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = l.url;
      setImg(l);
    } catch {
      setError("Couldn't open this image. Try a JPG, PNG, WebP or HEIC file.");
    } finally {
      setBusy(false);
    }
  }, []);

  const reset = useCallback(() => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setImg(null);
  }, []);

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const f = Array.from(e.clipboardData?.files ?? []).find((x) => x.type.startsWith("image/"));
      if (f) load(f);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [load]);

  if (!img) return <Dropzone onFile={load} busy={busy} error={error} />;
  return <>{children(img, reset)}</>;
}

function Dropzone({ onFile, busy, error }: { onFile: (f: File) => void; busy: boolean; error: string | null }) {
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  return (
    <div>
      <div role="button" tabIndex={0}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) onFile(f); }}
        className={`flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-8 text-center transition ${
          over ? "border-violet-500 bg-violet-50 dark:bg-violet-950/30"
               : "border-zinc-300 bg-white hover:border-violet-400 dark:border-zinc-700 dark:bg-zinc-900"
        }`}>
        <div className="text-5xl">🖼️</div>
        <p className="text-lg font-semibold">{busy ? "Opening image…" : "Drop an image here or click to choose"}</p>
        <p className="text-sm text-zinc-500">JPG, PNG, WebP, HEIC, GIF. You can also paste with Ctrl+V.</p>
        <span className="mt-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white">Select image</span>
      </div>
      <input ref={input} type="file" accept="image/*,.heic,.heif" hidden
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }} />
      {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
      <p className="mt-3 text-center text-xs text-zinc-500">🔒 Your image never leaves your device.</p>
    </div>
  );
}
