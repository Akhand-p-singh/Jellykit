"use client";
import { useState } from "react";
import { ToolFrame } from "@/components/ToolFrame";
import { Workspace } from "@/components/Workspace";
import { ResultBox, useObjectUrl, type Output } from "@/components/Result";
import { Button, Field, Range, Segmented, chip, inputCls } from "@/components/ui";
import { exportCanvas, fitCanvas, outName, outTypeFor, type Fit, type Loaded } from "@/lib/image";

const PRESETS = [
  { label: "Passport (35×45mm)", w: 413, h: 531 },
  { label: "Instagram post", w: 1080, h: 1080 },
  { label: "Instagram story", w: 1080, h: 1920 },
  { label: "YouTube thumbnail", w: 1280, h: 720 },
  { label: "Full HD", w: 1920, h: 1080 },
  { label: "WhatsApp DP", w: 500, h: 500 },
];
const MAX_SIDE = 10000;

export default function Resizer() {
  return <ToolFrame>{(img, reset) => <Inner key={img.url} img={img} onReset={reset} />}</ToolFrame>;
}

function Inner({ img, onReset }: { img: Loaded; onReset: () => void }) {
  const ratio = img.width / img.height;
  const [mode, setMode] = useState<"px" | "pct">("px");
  const [w, setW] = useState(img.width);
  const [h, setH] = useState(img.height);
  const [pct, setPct] = useState(50);
  const [lock, setLock] = useState(true);
  const [fit, setFit] = useState<Fit>("cover");
  const [bg, setBg] = useState("#ffffff");
  const [out, setOut] = useState<Output | null>(null);
  const [busy, setBusy] = useState(false);
  const url = useObjectUrl(out?.blob ?? null);

  const tw = mode === "pct" ? Math.max(1, Math.round((img.width * pct) / 100)) : w;
  const th = mode === "pct" ? Math.max(1, Math.round((img.height * pct) / 100)) : h;
  const aspectChanged = tw > 0 && th > 0 && Math.abs(tw / th - ratio) > 0.01;
  const tooBig = tw > MAX_SIDE || th > MAX_SIDE;
  const invalid = tw < 1 || th < 1 || tooBig;

  const setWidth = (v: number) => { setW(v); if (lock) setH(Math.max(1, Math.round(v / ratio))); setOut(null); };
  const setHeight = (v: number) => { setH(v); if (lock) setW(Math.max(1, Math.round(v * ratio))); setOut(null); };

  async function run() {
    setBusy(true);
    try {
      const type = outTypeFor(img.file.type);
      const c = fitCanvas(img.img, tw, th, aspectChanged ? fit : "stretch", bg);
      const blob = await exportCanvas(c, type, 0.92);
      setOut({ blob, width: c.width, height: c.height, name: outName(img.file.name, `${c.width}x${c.height}`, type) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Workspace img={img} onReset={onReset}
      preview={<img src={url ?? img.url} alt="Preview" className="max-h-[70vh] max-w-full object-contain" />}>
      <Segmented value={mode} onChange={(v) => { setMode(v); setOut(null); }}
        options={[{ label: "Pixels", value: "px" }, { label: "Percent", value: "pct" }]} />

      {mode === "px" ? (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Width"><input type="number" min={1} value={w || ""} onChange={(e) => setWidth(Number(e.target.value))} className={inputCls} /></Field>
            <Field label="Height"><input type="number" min={1} value={h || ""} onChange={(e) => setHeight(Number(e.target.value))} className={inputCls} /></Field>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} className="accent-violet-600" />
            Keep aspect ratio
          </label>
          <Field label="Presets">
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button key={p.label} type="button" className={chip(w === p.w && h === p.h)}
                  onClick={() => { setLock(false); setW(p.w); setH(p.h); setOut(null); }}>
                  {p.label}
                </button>
              ))}
            </div>
          </Field>
          {aspectChanged && (
            <Field label="Shape doesn't match. How should it fit?">
              <Segmented value={fit} onChange={(v) => { setFit(v); setOut(null); }}
                options={[{ label: "Crop", value: "cover" }, { label: "Pad", value: "contain" }, { label: "Stretch", value: "stretch" }]} />
              {fit === "contain" && (
                <div className="flex items-center gap-2 pt-1 text-sm">
                  Padding color <input type="color" value={bg} onChange={(e) => { setBg(e.target.value); setOut(null); }} className="h-8 w-12 rounded" />
                </div>
              )}
            </Field>
          )}
        </>
      ) : (
        <Field label="Scale" hint={`${pct}% → ${tw} × ${th}`}>
          <Range value={pct} onChange={(v) => { setPct(v); setOut(null); }} min={1} max={200} />
        </Field>
      )}

      {tooBig && <p className="text-sm text-red-500">Maximum is {MAX_SIDE}px per side.</p>}
      <Button className="w-full" disabled={busy || invalid} onClick={run}>{busy ? "Resizing…" : `Resize to ${tw} × ${th}`}</Button>
      {out && <ResultBox out={out} originalSize={img.file.size} />}
    </Workspace>
  );
}
