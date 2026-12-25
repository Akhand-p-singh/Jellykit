"use client";
import { useEffect, useMemo, useState } from "react";
import { ToolFrame } from "@/components/ToolFrame";
import { Workspace } from "@/components/Workspace";
import { ResultBox, useObjectUrl, type Output } from "@/components/Result";
import { Button, Field, Range, Segmented } from "@/components/ui";
import { canvasToBlob, flatten, outName, resample, supportsType, type Loaded, type OutType } from "@/lib/image";

export default function Compressor() {
  return <ToolFrame>{(img, reset) => <Inner key={img.url} img={img} onReset={reset} />}</ToolFrame>;
}

function Inner({ img, onReset }: { img: Loaded; onReset: () => void }) {
  const webp = useMemo(() => supportsType("image/webp"), []);
  const [q, setQ] = useState(70);
  const [type, setType] = useState<OutType>(img.file.type === "image/webp" && webp ? "image/webp" : "image/jpeg");
  const [out, setOut] = useState<Output | null>(null);
  const [showOrig, setShowOrig] = useState(false);
  const url = useObjectUrl(out?.blob ?? null);
  const base = useMemo(() => flatten(resample(img.img, img.width, img.height), type), [img, type]);

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(async () => {
      const blob = await canvasToBlob(base, type, q / 100);
      if (!cancelled) setOut({ blob, width: base.width, height: base.height, name: outName(img.file.name, "compressed", type) });
    }, 250);
    return () => { cancelled = true; clearTimeout(t); };
  }, [base, q, type, img.file.name]);

  return (
    <Workspace img={img} onReset={onReset}
      preview={<img src={showOrig || !url ? img.url : url} alt="Preview" className="max-h-[70vh] max-w-full object-contain" />}>
      <Field label="Quality" hint={`${q}%`}><Range value={q} onChange={setQ} min={5} max={100} /></Field>
      <Field label="Format">
        <Segmented value={type} onChange={setType}
          options={[{ label: "JPG", value: "image/jpeg" }, { label: "WebP", value: "image/webp", disabled: !webp }]} />
      </Field>
      <Button variant="ghost" className="w-full select-none"
        onPointerDown={() => setShowOrig(true)} onPointerUp={() => setShowOrig(false)} onPointerLeave={() => setShowOrig(false)}>
        Hold to compare with original
      </Button>
      {out && <ResultBox out={out} originalSize={img.file.size} />}
    </Workspace>
  );
}
