"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ToolFrame } from "@/components/ToolFrame";
import { Workspace } from "@/components/Workspace";
import { Button, Field, Range, Segmented } from "@/components/ui";
import { downloadBlob, exportCanvas, makeCanvas, outName, outTypeFor, type Loaded } from "@/lib/image";

type Mode = "blur" | "pixelate";
type Rect = { x: number; y: number; w: number; h: number; mode: Mode; strength: number };

export default function BlurPixelate() {
  return <ToolFrame>{(img, reset) => <Inner key={img.url} img={img} onReset={reset} />}</ToolFrame>;
}

function Inner({ img, onReset }: { img: Loaded; onReset: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [mode, setMode] = useState<Mode>("blur");
  const [strength, setStrength] = useState(20);
  const [rects, setRects] = useState<Rect[]>([]);
  const [draft, setDraft] = useState<Rect | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img.img, 0, 0);
    for (const r of draft ? [...rects, draft] : rects) {
      if (r.w < 2 || r.h < 2) continue;
      const block = Math.max(2, (Math.max(img.width, img.height) * r.strength) / 1000);
      const sw = Math.max(1, Math.round(r.w / block));
      const sh = Math.max(1, Math.round(r.h / block));
      const { c: tiny, ctx: t } = makeCanvas(sw, sh);
      t.drawImage(img.img, r.x, r.y, r.w, r.h, 0, 0, sw, sh);
      ctx.imageSmoothingEnabled = r.mode === "blur";
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(tiny, 0, 0, sw, sh, r.x, r.y, r.w, r.h);
    }
  }, [img, rects, draft]);

  function point(e: PointerEvent<HTMLCanvasElement>) {
    const b = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - b.left) * img.width) / b.width;
    const y = ((e.clientY - b.top) * img.height) / b.height;
    return { x: Math.min(img.width, Math.max(0, x)), y: Math.min(img.height, Math.max(0, y)) };
  }

  function down(e: PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = point(e);
  }

  function move(e: PointerEvent<HTMLCanvasElement>) {
    if (!start.current) return;
    const p = point(e);
    const s = start.current;
    setDraft({
      x: Math.round(Math.min(s.x, p.x)), y: Math.round(Math.min(s.y, p.y)),
      w: Math.round(Math.abs(p.x - s.x)), h: Math.round(Math.abs(p.y - s.y)),
      mode, strength,
    });
  }

  function up() {
    if (draft && draft.w > 4 && draft.h > 4) setRects((r) => [...r, draft]);
    setDraft(null);
    start.current = null;
  }

  async function download() {
    if (!ref.current) return;
    setBusy(true);
    try {
      const type = outTypeFor(img.file.type);
      downloadBlob(await exportCanvas(ref.current, type, 0.92), outName(img.file.name, "blurred", type));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Workspace img={img} onReset={onReset}
      preview={
        <canvas ref={ref} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          className="h-auto max-h-[70vh] w-auto max-w-full cursor-crosshair touch-none" />
      }>
      <p className="text-sm text-zinc-500">Drag on the image to cover an area. You can add as many areas as you like.</p>
      <Field label="Style">
        <Segmented value={mode} onChange={setMode}
          options={[{ label: "Blur", value: "blur" }, { label: "Pixelate", value: "pixelate" }]} />
      </Field>
      <Field label="Strength" hint={strength}><Range value={strength} onChange={setStrength} min={5} max={50} /></Field>
      <p className="text-xs text-zinc-500">Style and strength apply to the next area you draw.</p>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="ghost" disabled={!rects.length} onClick={() => setRects((r) => r.slice(0, -1))}>Undo</Button>
        <Button variant="ghost" disabled={!rects.length} onClick={() => setRects([])}>Clear all</Button>
      </div>
      <Button className="w-full" disabled={busy || !rects.length} onClick={download}>⬇ Download</Button>
    </Workspace>
  );
}
