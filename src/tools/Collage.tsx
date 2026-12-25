"use client";
import { useEffect, useRef, useState } from "react";
import { MultiLayout, useImageList } from "@/components/ImageList";
import { Button, Field, Range, Segmented } from "@/components/ui";
import { downloadBlob, exportCanvas, makeCanvas, type Loaded } from "@/lib/image";

type Layout = "row" | "column" | "grid";

function build(items: Loaded[], layout: Layout, gap: number, bg: string) {
  if (layout === "grid") {
    const cols = items.length <= 4 ? 2 : 3;
    const rows = Math.ceil(items.length / cols);
    const cell = 800;
    const { c, ctx } = makeCanvas(cols * cell + (cols + 1) * gap, rows * cell + (rows + 1) * gap);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
    items.forEach((it, i) => {
      const x = gap + (i % cols) * (cell + gap);
      const y = gap + Math.floor(i / cols) * (cell + gap);
      const side = Math.min(it.width, it.height);
      ctx.drawImage(it.img, (it.width - side) / 2, (it.height - side) / 2, side, side, x, y, cell, cell);
    });
    return c;
  }

  const row = layout === "row";
  const length = (b: number) =>
    items.reduce((a, it) => a + (row ? (it.width * b) / it.height : (it.height * b) / it.width), 0);
  let base = Math.min(1600, ...items.map((it) => (row ? it.height : it.width)));
  if (length(base) > 12000) base = Math.floor((base * 12000) / length(base));
  const total = Math.round(length(base)) + gap * (items.length + 1);
  const { c, ctx } = row ? makeCanvas(total, base + 2 * gap) : makeCanvas(base + 2 * gap, total);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  let pos = gap;
  for (const it of items) {
    const len = row ? (it.width * base) / it.height : (it.height * base) / it.width;
    if (row) ctx.drawImage(it.img, pos, gap, len, base);
    else ctx.drawImage(it.img, gap, pos, base, len);
    pos += len + gap;
  }
  return c;
}

export default function Collage() {
  const list = useImageList();
  const ref = useRef<HTMLCanvasElement>(null);
  const [layout, setLayout] = useState<Layout>("row");
  const [gap, setGap] = useState(20);
  const [bg, setBg] = useState("#ffffff");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const c = ref.current;
    if (!c || !list.items.length) return;
    const built = build(list.items, layout, gap, bg);
    c.width = built.width;
    c.height = built.height;
    c.getContext("2d")!.drawImage(built, 0, 0);
  }, [list.items, layout, gap, bg]);

  async function download() {
    if (!ref.current) return;
    setBusy(true);
    try {
      downloadBlob(await exportCanvas(ref.current, "image/jpeg", 0.92, bg), "pixydeck-collage.jpg");
    } finally {
      setBusy(false);
    }
  }

  return (
    <MultiLayout list={list}
      extra={<canvas ref={ref} className={list.items.length ? "h-auto max-h-[60vh] w-auto max-w-full rounded-lg border border-zinc-200 dark:border-zinc-700" : "hidden"} />}>
      <Field label="Layout">
        <Segmented value={layout} onChange={setLayout}
          options={[{ label: "Side by side", value: "row" }, { label: "Stacked", value: "column" }, { label: "Grid", value: "grid" }]} />
      </Field>
      <Field label="Spacing" hint={`${gap}px`}><Range value={gap} onChange={setGap} min={0} max={100} /></Field>
      <div className="flex items-center gap-2 text-sm">
        Background <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-8 w-12 rounded" />
      </div>
      <Button className="w-full" disabled={busy || !list.items.length} onClick={download}>⬇ Download</Button>
    </MultiLayout>
  );
}
