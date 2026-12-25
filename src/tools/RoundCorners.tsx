"use client";
import { useEffect, useRef, useState } from "react";
import { ToolFrame } from "@/components/ToolFrame";
import { Workspace } from "@/components/Workspace";
import { Button, Field, Range } from "@/components/ui";
import { downloadBlob, exportCanvas, outName, type Loaded } from "@/lib/image";

export default function RoundCorners() {
  return <ToolFrame>{(img, reset) => <Inner key={img.url} img={img} onReset={reset} />}</ToolFrame>;
}

function Inner({ img, onReset }: { img: Loaded; onReset: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [radius, setRadius] = useState(15);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const w = img.width;
    const h = img.height;
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d")!;
    const r = (Math.min(w, h) * radius) / 100;
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.arcTo(w, 0, w, h, r);
    ctx.arcTo(w, h, 0, h, r);
    ctx.arcTo(0, h, 0, 0, r);
    ctx.arcTo(0, 0, w, 0, r);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(img.img, 0, 0);
  }, [img, radius]);

  async function download() {
    if (!ref.current) return;
    setBusy(true);
    try {
      downloadBlob(await exportCanvas(ref.current, "image/png"), outName(img.file.name, "rounded", "image/png"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Workspace img={img} onReset={onReset}
      preview={<canvas ref={ref} className="h-auto max-h-[70vh] w-auto max-w-full" />}>
      <Field label="Corner roundness" hint={`${radius}%`}><Range value={radius} onChange={setRadius} min={0} max={50} /></Field>
      <p className="text-xs text-zinc-500">At 50% a square image becomes a circle. The download is a PNG with transparent corners.</p>
      <Button className="w-full" disabled={busy} onClick={download}>⬇ Download PNG</Button>
    </Workspace>
  );
}
