"use client";
import { useEffect, useRef, useState } from "react";
import { ToolFrame } from "@/components/ToolFrame";
import { Workspace } from "@/components/Workspace";
import { Button, Field, Range, chip, inputCls } from "@/components/ui";
import { downloadBlob, exportCanvas, outName, outTypeFor, type Loaded } from "@/lib/image";

const POS = ["tl", "tc", "tr", "ml", "mc", "mr", "bl", "bc", "br"] as const;
type Pos = (typeof POS)[number] | "tile";

export default function Watermark() {
  return <ToolFrame>{(img, reset) => <Inner key={img.url} img={img} onReset={reset} />}</ToolFrame>;
}

function Inner({ img, onReset }: { img: Loaded; onReset: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [text, setText] = useState("© My Brand");
  const [size, setSize] = useState(5);
  const [color, setColor] = useState("#ffffff");
  const [opacity, setOpacity] = useState(60);
  const [pos, setPos] = useState<Pos>("br");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img.img, 0, 0);
    if (!text.trim()) return;

    const px = Math.max(8, (img.width * size) / 100);
    ctx.font = `700 ${px}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    ctx.fillStyle = color;
    ctx.globalAlpha = opacity / 100;
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = px / 8;

    if (pos === "tile") {
      const tw = ctx.measureText(text).width;
      const stepX = tw + px * 2;
      const stepY = px * 3.5;
      const R = Math.hypot(c.width, c.height);
      ctx.translate(c.width / 2, c.height / 2);
      ctx.rotate(-Math.PI / 6);
      ctx.textAlign = "center";
      let row = 0;
      for (let y = -R / 2; y <= R / 2; y += stepY, row++) {
        const off = row % 2 ? stepX / 2 : 0;
        for (let x = -R / 2 - stepX; x <= R / 2 + stepX; x += stepX) ctx.fillText(text, x + off, y);
      }
    } else {
      const m = px * 0.8;
      const [v, hz] = pos;
      ctx.textAlign = hz === "l" ? "left" : hz === "r" ? "right" : "center";
      const x = hz === "l" ? m : hz === "r" ? c.width - m : c.width / 2;
      const y = v === "t" ? m + px / 2 : v === "b" ? c.height - m - px / 2 : c.height / 2;
      ctx.fillText(text, x, y);
    }
  }, [img, text, size, color, opacity, pos]);

  async function download() {
    if (!ref.current) return;
    setBusy(true);
    try {
      const type = outTypeFor(img.file.type);
      downloadBlob(await exportCanvas(ref.current, type, 0.92), outName(img.file.name, "watermarked", type));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Workspace img={img} onReset={onReset}
      preview={<canvas ref={ref} className="h-auto max-h-[70vh] w-auto max-w-full" />}>
      <Field label="Text"><input value={text} onChange={(e) => setText(e.target.value)} className={inputCls} /></Field>
      <Field label="Size" hint={`${size}%`}><Range value={size} onChange={setSize} min={2} max={20} /></Field>
      <Field label="Opacity" hint={`${opacity}%`}><Range value={opacity} onChange={setOpacity} min={10} max={100} /></Field>
      <div className="flex items-center gap-2 text-sm">
        Color <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-8 w-12 rounded" />
      </div>
      <Field label="Position">
        <div className="flex items-start gap-3">
          <div className="grid grid-cols-3 gap-1">
            {POS.map((p) => (
              <button key={p} type="button" aria-label={p} onClick={() => setPos(p)}
                className={`h-8 w-8 rounded-md border ${pos === p ? "border-violet-600 bg-violet-600" : "border-zinc-300 hover:border-violet-400 dark:border-zinc-700"}`} />
            ))}
          </div>
          <button type="button" onClick={() => setPos("tile")} className={chip(pos === "tile")}>Tile across</button>
        </div>
      </Field>
      <Button className="w-full" disabled={busy} onClick={download}>⬇ Download</Button>
    </Workspace>
  );
}
