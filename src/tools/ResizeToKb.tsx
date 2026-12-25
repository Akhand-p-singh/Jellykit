"use client";
import { useMemo, useState } from "react";
import { ToolFrame } from "@/components/ToolFrame";
import { Workspace } from "@/components/Workspace";
import { ResultBox, useObjectUrl, type Output } from "@/components/Result";
import { Button, Field, Segmented, chip, inputCls } from "@/components/ui";
import { compressToTarget, outName, supportsType, type Loaded } from "@/lib/image";

const SIZES = [10, 20, 50, 100, 200, 500];

export default function ResizeToKb({ preset }: { preset?: string }) {
  return (
    <ToolFrame>
      {(img, reset) => <Inner key={img.url} img={img} onReset={reset} initialKb={Number(preset) || 50} />}
    </ToolFrame>
  );
}

function Inner({ img, onReset, initialKb }: { img: Loaded; onReset: () => void; initialKb: number }) {
  const webp = useMemo(() => supportsType("image/webp"), []);
  const [kb, setKb] = useState(initialKb);
  const [type, setType] = useState<"image/jpeg" | "image/webp">("image/jpeg");
  const [out, setOut] = useState<Output | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const url = useObjectUrl(out?.blob ?? null);

  const change = (fn: () => void) => { fn(); setOut(null); setNote(null); };

  async function run() {
    if (!kb || kb < 1) return;
    setBusy(true);
    setNote(null);
    try {
      const target = kb * 1024;
      const r = await compressToTarget(img.img, target, type);
      setOut({ ...r, name: outName(img.file.name, `${kb}kb`, type) });
      if (r.blob.size > target) setNote(`Couldn't get down to ${kb} KB. This is the smallest version possible.`);
      else if (r.width < img.width) setNote(`To reach ${kb} KB, the image was resized to ${r.width} × ${r.height} px.`);
    } catch {
      setNote("Something went wrong while compressing.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Workspace img={img} onReset={onReset}
      preview={<img src={url ?? img.url} alt="Preview" className="max-h-[70vh] max-w-full object-contain" />}>
      <Field label="Target size (max)">
        <div className="flex items-center gap-2">
          <input type="number" min={1} value={kb || ""} onChange={(e) => change(() => setKb(Number(e.target.value)))} className={inputCls} />
          <span className="text-sm text-zinc-500">KB</span>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          {SIZES.map((s) => (
            <button key={s} type="button" onClick={() => change(() => setKb(s))} className={chip(s === kb)}>{s} KB</button>
          ))}
        </div>
      </Field>
      <Field label="Format">
        <Segmented value={type} onChange={(v) => change(() => setType(v))}
          options={[{ label: "JPG", value: "image/jpeg" }, { label: "WebP", value: "image/webp", disabled: !webp }]} />
      </Field>
      <Button className="w-full" disabled={busy || kb < 1} onClick={run}>
        {busy ? "Compressing…" : `Compress to ${kb || "?"} KB`}
      </Button>
      {note && <p className="text-sm text-amber-600 dark:text-amber-400">{note}</p>}
      {out && <ResultBox out={out} originalSize={img.file.size} />}
      <p className="text-xs text-zinc-500">1 KB = 1024 bytes, the same way exam and government portals count it.</p>
    </Workspace>
  );
}
