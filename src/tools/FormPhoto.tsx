"use client";
import { useState } from "react";
import { ToolFrame } from "@/components/ToolFrame";
import { Workspace } from "@/components/Workspace";
import { ResultBox, useObjectUrl, type Output } from "@/components/Result";
import { Button, Field, Segmented, inputCls } from "@/components/ui";
import { canvasToBlob, fitCanvas, flatten, outName, type Loaded } from "@/lib/image";

type Init = { w: number; h: number; kb: number };

export default function FormPhoto({ preset }: { preset?: string }) {
  const [w, h, kb] = (preset ?? "200x230x50").split("x").map(Number);
  const init = { w: w || 200, h: h || 230, kb: kb || 50 };
  return <ToolFrame>{(img, reset) => <Inner key={img.url} img={img} onReset={reset} init={init} />}</ToolFrame>;
}

function Inner({ img, onReset, init }: { img: Loaded; onReset: () => void; init: Init }) {
  const [w, setW] = useState(init.w);
  const [h, setH] = useState(init.h);
  const [kb, setKb] = useState(init.kb);
  const [fit, setFit] = useState<"contain" | "cover">("contain");
  const [out, setOut] = useState<Output | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const url = useObjectUrl(out?.blob ?? null);

  const invalid = w < 1 || h < 1 || kb < 1 || w > 10000 || h > 10000;
  const change = (fn: () => void) => { fn(); setOut(null); setNote(null); };

  async function run() {
    setBusy(true);
    setNote(null);
    try {
      const c = flatten(fitCanvas(img.img, w, h, fit, "#ffffff"), "image/jpeg");
      const target = kb * 1024;
      let best = await canvasToBlob(c, "image/jpeg", 0.95);
      if (best.size > target) {
        let lo = 0.05;
        let hi = 0.95;
        let found: Blob | null = null;
        for (let i = 0; i < 8; i++) {
          const q = (lo + hi) / 2;
          const b = await canvasToBlob(c, "image/jpeg", q);
          if (b.size <= target) { found = b; lo = q; } else hi = q;
        }
        if (!found) {
          found = await canvasToBlob(c, "image/jpeg", 0.05);
          if (found.size > target) setNote(`Couldn't reach ${kb} KB at ${w} × ${h} px. This is the smallest possible.`);
        }
        best = found;
      }
      setOut({ blob: best, width: c.width, height: c.height, name: outName(img.file.name, `${w}x${h}`, "image/jpeg") });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Workspace img={img} onReset={onReset}
      preview={<img src={url ?? img.url} alt="Preview" className="max-h-[70vh] max-w-full object-contain" />}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Width (px)">
          <input type="number" min={1} value={w || ""} onChange={(e) => change(() => setW(Number(e.target.value)))} className={inputCls} />
        </Field>
        <Field label="Height (px)">
          <input type="number" min={1} value={h || ""} onChange={(e) => change(() => setH(Number(e.target.value)))} className={inputCls} />
        </Field>
      </div>
      <Field label="Maximum size (KB)">
        <input type="number" min={1} value={kb || ""} onChange={(e) => change(() => setKb(Number(e.target.value)))} className={inputCls} />
      </Field>
      <Field label="If the shape doesn't match">
        <Segmented value={fit} onChange={(v) => change(() => setFit(v))}
          options={[{ label: "Add white space", value: "contain" }, { label: "Crop to fit", value: "cover" }]} />
      </Field>
      <p className="text-xs text-zinc-500">Enter the exact width, height and KB limit that your form asks for. Output is JPG.</p>
      <Button className="w-full" disabled={busy || invalid} onClick={run}>{busy ? "Working…" : "Create"}</Button>
      {note && <p className="text-sm text-amber-600 dark:text-amber-400">{note}</p>}
      {out && <ResultBox out={out} originalSize={img.file.size} />}
    </Workspace>
  );
}
