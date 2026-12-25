"use client";
import { useRef, useState } from "react";

export function FileDrop({ accept, multiple, label, hint, onFiles }: {
  accept: string; multiple?: boolean; label: string; hint?: string; onFiles: (files: File[]) => void;
}) {
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  return (
    <div>
      <div role="button" tabIndex={0}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const f = Array.from(e.dataTransfer.files);
          if (f.length) onFiles(multiple ? f : [f[0]]);
        }}
        className={`flex min-h-[160px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center transition ${
          over ? "border-violet-500 bg-violet-50 dark:bg-violet-950/30"
               : "border-zinc-300 hover:border-violet-400 dark:border-zinc-700"
        }`}>
        <div className="text-4xl">📂</div>
        <p className="font-semibold">{label}</p>
        {hint && <p className="text-sm text-zinc-500">{hint}</p>}
      </div>
      <input ref={input} type="file" accept={accept} multiple={multiple} hidden
        onChange={(e) => { const f = Array.from(e.target.files ?? []); if (f.length) onFiles(f); e.target.value = ""; }} />
    </div>
  );
}
