"use client";
import { useEffect, useRef, useState } from "react";
import { ToolFrame } from "@/components/ToolFrame";
import { Workspace } from "@/components/Workspace";
import { Button, Field, Range, inputCls } from "@/components/ui";
import { downloadBlob, exportCanvas, outName, outTypeFor, type Loaded } from "@/lib/image";

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const test = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(test).width > maxW) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export default function AddText() {
  return <ToolFrame>{(img, reset) => <Inner key={img.url} img={img} onReset={reset} />}</ToolFrame>;
}

function Inner({ img, onReset }: { img: Loaded; onReset: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [top, setTop] = useState("Top text");
  const [bottom, setBottom] = useState("Bottom text");
  const [size, setSize] = useState(8);
  const [color, setColor] = useState("#ffffff");
  const [outline, setOutline] = useState(true);
  const [caps, setCaps] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img.img, 0, 0);
    const px = Math.max(10, (img.width * size) / 100);
    ctx.font = `900 ${px}px Impact, "Arial Black", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = color;
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = px / 8;
    ctx.lineJoin = "round";
    const lineH = px * 1.15;
    const margin = px * 0.4;
    const draw = (text: string, fromBottom: boolean) => {
      const lines = wrap(ctx, caps ? text.toUpperCase() : text, img.width * 0.92);
      lines.forEach((line, i) => {
        const y = fromBottom ? img.height - margin - lineH * (lines.length - i) : margin + lineH * i;
        if (outline) ctx.strokeText(line, img.width / 2, y);
        ctx.fillText(line, img.width / 2, y);
      });
    };
    draw(top, false);
    draw(bottom, true);
  }, [img, top, bottom, size, color, outline, caps]);

  async function download() {
    if (!ref.current) return;
    setBusy(true);
    try {
      const type = outTypeFor(img.file.type);
      downloadBlob(await exportCanvas(ref.current, type, 0.92), outName(img.file.name, "text", type));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Workspace img={img} onReset={onReset}
      preview={<canvas ref={ref} className="h-auto max-h-[70vh] w-auto max-w-full" />}>
      <Field label="Top text"><input value={top} onChange={(e) => setTop(e.target.value)} className={inputCls} /></Field>
      <Field label="Bottom text"><input value={bottom} onChange={(e) => setBottom(e.target.value)} className={inputCls} /></Field>
      <Field label="Text size" hint={`${size}%`}><Range value={size} onChange={setSize} min={3} max={20} /></Field>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">
          Color <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-8 w-12 rounded" />
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={outline} onChange={(e) => setOutline(e.target.checked)} className="accent-violet-600" /> Black outline
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={caps} onChange={(e) => setCaps(e.target.checked)} className="accent-violet-600" /> CAPITALS
        </label>
      </div>
      <Button className="w-full" disabled={busy} onClick={download}>⬇ Download</Button>
    </Workspace>
  );
}
