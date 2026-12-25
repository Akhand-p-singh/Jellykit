"use client";
import { useState } from "react";
import { ToolFrame } from "@/components/ToolFrame";
import { Workspace } from "@/components/Workspace";
import { Button, Field, Range, chip } from "@/components/ui";
import { downloadBlob, exportCanvas, outName, outTypeFor, resample, type Loaded } from "@/lib/image";
import { DEFAULT_FILTERS, PRESETS, applyFilters, cssFilter, type FilterState } from "@/lib/filters";

const SLIDERS: { key: keyof FilterState; label: string; min: number; max: number; unit: string }[] = [
  { key: "brightness", label: "Brightness", min: 0, max: 200, unit: "%" },
  { key: "contrast", label: "Contrast", min: 0, max: 200, unit: "%" },
  { key: "saturate", label: "Saturation", min: 0, max: 200, unit: "%" },
  { key: "grayscale", label: "Grayscale", min: 0, max: 100, unit: "%" },
  { key: "sepia", label: "Sepia", min: 0, max: 100, unit: "%" },
  { key: "hue", label: "Hue", min: 0, max: 360, unit: "°" },
  { key: "invert", label: "Invert", min: 0, max: 100, unit: "%" },
];

export default function Filters() {
  return <ToolFrame>{(img, reset) => <Inner key={img.url} img={img} onReset={reset} />}</ToolFrame>;
}

function Inner({ img, onReset }: { img: Loaded; onReset: () => void }) {
  const [f, setF] = useState<FilterState>(DEFAULT_FILTERS);
  const [preset, setPreset] = useState("Original");
  const [showOrig, setShowOrig] = useState(false);
  const [busy, setBusy] = useState(false);

  async function download() {
    setBusy(true);
    try {
      await new Promise((r) => setTimeout(r, 20)); // let the "Saving…" label show first
      const c = resample(img.img, img.width, img.height);
      const ctx = c.getContext("2d")!;
      const d = ctx.getImageData(0, 0, c.width, c.height);
      applyFilters(d, f);
      ctx.putImageData(d, 0, 0);
      const type = outTypeFor(img.file.type);
      downloadBlob(await exportCanvas(c, type, 0.92), outName(img.file.name, "edited", type));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Workspace img={img} onReset={onReset}
      preview={<img src={img.url} alt="Preview" style={{ filter: showOrig ? "none" : cssFilter(f) }} className="max-h-[70vh] max-w-full object-contain" />}>
      <Field label="Presets">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button key={p.name} type="button" className={chip(preset === p.name)}
              onClick={() => { setPreset(p.name); setF({ ...DEFAULT_FILTERS, ...p.f }); }}>
              {p.name}
            </button>
          ))}
        </div>
      </Field>
      {SLIDERS.map((s) => (
        <Field key={s.key} label={s.label} hint={`${f[s.key]}${s.unit}`}>
          <Range value={f[s.key]} min={s.min} max={s.max} onChange={(v) => { setPreset(""); setF({ ...f, [s.key]: v }); }} />
        </Field>
      ))}
      <Button variant="ghost" className="w-full select-none"
        onPointerDown={() => setShowOrig(true)} onPointerUp={() => setShowOrig(false)} onPointerLeave={() => setShowOrig(false)}>
        Hold to compare
      </Button>
      <Button className="w-full" disabled={busy} onClick={download}>{busy ? "Saving…" : "⬇ Download"}</Button>
    </Workspace>
  );
}
