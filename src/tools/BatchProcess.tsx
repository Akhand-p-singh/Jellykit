"use client";
import { useMemo, useState } from "react";
import { MultiLayout, useImageList } from "@/components/ImageList";
import { Button, Field, Range, Segmented, inputCls } from "@/components/ui";
import { compressToTarget, downloadBlob, exportCanvas, outName, resample, supportsType, type OutType } from "@/lib/image";
import { zipBlobs } from "@/lib/zip";

export default function BatchProcess() {
  const list = useImageList();
  const webp = useMemo(() => supportsType("image/webp"), []);
  const [type, setType] = useState<OutType>("image/jpeg");
  const [q, setQ] = useState(80);
  const [maxSide, setMaxSide] = useState(0);
  const [kb, setKb] = useState(0);
  const [progress, setProgress] = useState<string | null>(null);

  const useKb = kb > 0 && type !== "image/png";

  async function run() {
    const n = list.items.length;
    try {
      const out: { name: string; blob: Blob }[] = [];
      for (let i = 0; i < n; i++) {
        const it = list.items[i];
        setProgress(`Working on ${i + 1} of ${n}…`);
        let blob: Blob;
        if (kb > 0 && type !== "image/png") {
          blob = (await compressToTarget(it.img, kb * 1024, type)).blob;
        } else {
          const s = maxSide > 0 ? Math.min(1, maxSide / Math.max(it.width, it.height)) : 1;
          blob = await exportCanvas(resample(it.img, it.width * s, it.height * s), type, q / 100);
        }
        out.push({ name: `${String(i + 1).padStart(2, "0")}-${outName(it.file.name, "pixydeck", type)}`, blob });
      }
      if (out.length === 1) downloadBlob(out[0].blob, out[0].name);
      else downloadBlob(await zipBlobs(out), "pixydeck-batch.zip");
    } finally {
      setProgress(null);
    }
  }

  return (
    <MultiLayout list={list}>
      <Field label="Save as">
        <Segmented value={type} onChange={setType}
          options={[
            { label: "JPG", value: "image/jpeg" },
            { label: "PNG", value: "image/png" },
            { label: "WebP", value: "image/webp", disabled: !webp },
          ]} />
      </Field>
      {type !== "image/png" && (
        <Field label="Limit each file to (KB)" hint="optional">
          <input type="number" min={0} placeholder="No limit" value={kb || ""} onChange={(e) => setKb(Number(e.target.value))} className={inputCls} />
        </Field>
      )}
      {!useKb && (
        <>
          <Field label="Longest side (px)" hint="optional">
            <input type="number" min={0} placeholder="Keep original size" value={maxSide || ""} onChange={(e) => setMaxSide(Number(e.target.value))} className={inputCls} />
          </Field>
          {type !== "image/png" && (
            <Field label="Quality" hint={`${q}%`}><Range value={q} onChange={setQ} min={10} max={100} /></Field>
          )}
        </>
      )}
      <Button className="w-full" disabled={!!progress || !list.items.length} onClick={run}>
        {progress ?? `Process ${list.items.length} image${list.items.length === 1 ? "" : "s"}`}
      </Button>
      <p className="text-xs text-zinc-500">Several images download together as one ZIP file.</p>
    </MultiLayout>
  );
}
