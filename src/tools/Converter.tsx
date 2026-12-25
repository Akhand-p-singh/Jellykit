"use client";
import { useMemo, useState } from "react";
import { ToolFrame } from "@/components/ToolFrame";
import { Workspace } from "@/components/Workspace";
import { ResultBox, type Output } from "@/components/Result";
import { Button, Field, Range, Segmented } from "@/components/ui";
import { exportCanvas, outName, resample, supportsType, type Loaded, type OutType } from "@/lib/image";

const TYPES: OutType[] = ["image/jpeg", "image/png", "image/webp"];

export default function Converter({ preset }: { preset?: string }) {
  const initial = TYPES.includes(preset as OutType) ? (preset as OutType) : "image/jpeg";
  return <ToolFrame>{(img, reset) => <Inner key={img.url} img={img} onReset={reset} initial={initial} />}</ToolFrame>;
}

function Inner({ img, onReset, initial }: { img: Loaded; onReset: () => void; initial: OutType }) {
  const webp = useMemo(() => supportsType("image/webp"), []);
  const [type, setType] = useState<OutType>(initial === "image/webp" && !webp ? "image/jpeg" : initial);
  const [q, setQ] = useState(92);
  const [bg, setBg] = useState("#ffffff");
  const [out, setOut] = useState<Output | null>(null);
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      const c = resample(img.img, img.width, img.height);
      const blob = await exportCanvas(c, type, q / 100, bg);
      setOut({ blob, width: c.width, height: c.height, name: outName(img.file.name, "converted", type) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Workspace img={img} onReset={onReset}
      preview={<img src={img.url} alt="Preview" className="max-h-[70vh] max-w-full object-contain" />}>
      <Field label="Convert to">
        <Segmented value={type} onChange={(v) => { setType(v); setOut(null); }}
          options={[
            { label: "JPG", value: "image/jpeg" },
            { label: "PNG", value: "image/png" },
            { label: "WebP", value: "image/webp", disabled: !webp },
          ]} />
      </Field>
      {type !== "image/png" && (
        <Field label="Quality" hint={`${q}%`}><Range value={q} onChange={(v) => { setQ(v); setOut(null); }} min={10} max={100} /></Field>
      )}
      {type === "image/jpeg" && (
        <div className="flex items-center gap-2 text-sm">
          Fill transparent areas with
          <input type="color" value={bg} onChange={(e) => { setBg(e.target.value); setOut(null); }} className="h-8 w-12 rounded" />
        </div>
      )}
      <Button className="w-full" disabled={busy} onClick={run}>{busy ? "Converting…" : "Convert"}</Button>
      {out && <ResultBox out={out} originalSize={img.file.size} />}
    </Workspace>
  );
}
