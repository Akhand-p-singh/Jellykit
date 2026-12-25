"use client";
import { useEffect, useRef, useState } from "react";
import { ToolFrame } from "@/components/ToolFrame";
import { Workspace } from "@/components/Workspace";
import { Button, Field, Range } from "@/components/ui";
import { downloadBlob, exportCanvas, outName, outTypeFor, type Loaded } from "@/lib/image";

export default function RotateFlip() {
  return <ToolFrame>{(img, reset) => <Inner key={img.url} img={img} onReset={reset} />}</ToolFrame>;
}

function Inner({ img, onReset }: { img: Loaded; onReset: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [quarter, setQuarter] = useState(0);
  const [fine, setFine] = useState(0);
  const [fh, setFh] = useState(false);
  const [fv, setFv] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const rad = ((quarter * 90 + fine) * Math.PI) / 180;
    const W = img.width, H = img.height;
    const cos = Math.abs(Math.cos(rad)), sin = Math.abs(Math.sin(rad));
    c.width = Math.round(W * cos + H * sin);
    c.height = Math.round(W * sin + H * cos);
    const ctx = c.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.translate(c.width / 2, c.height / 2);
    ctx.rotate(rad);
    ctx.scale(fh ? -1 : 1, fv ? -1 : 1);
    ctx.drawImage(img.img, -W / 2, -H / 2);
  }, [img, quarter, fine, fh, fv]);

  async function download() {
    if (!ref.current) return;
    setBusy(true);
    try {
      const type = outTypeFor(img.file.type);
      const blob = await exportCanvas(ref.current, type, 0.92);
      downloadBlob(blob, outName(img.file.name, "rotated", type));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Workspace img={img} onReset={onReset}
      preview={<canvas ref={ref} className="h-auto max-h-[70vh] w-auto max-w-full" />}>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="ghost" onClick={() => setQuarter((q) => (q + 3) % 4)}>⟲ Left</Button>
        <Button variant="ghost" onClick={() => setQuarter((q) => (q + 1) % 4)}>⟳ Right</Button>
        <Button variant="ghost" onClick={() => setFh((v) => !v)}>↔ Flip H</Button>
        <Button variant="ghost" onClick={() => setFv((v) => !v)}>↕ Flip V</Button>
      </div>
      <Field label="Straighten" hint={`${fine}°`}><Range value={fine} onChange={setFine} min={-45} max={45} /></Field>
      {fine !== 0 && outTypeFor(img.file.type) === "image/jpeg" && (
        <p className="text-xs text-zinc-500">The corners will be white because JPG has no transparency.</p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Button variant="ghost" onClick={() => { setQuarter(0); setFine(0); setFh(false); setFv(false); }}>Reset</Button>
        <Button disabled={busy} onClick={download}>⬇ Download</Button>
      </div>
    </Workspace>
  );
}
