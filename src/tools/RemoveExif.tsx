"use client";
import { useState } from "react";
import { ToolFrame } from "@/components/ToolFrame";
import { Workspace } from "@/components/Workspace";
import { ResultBox, type Output } from "@/components/Result";
import { Button } from "@/components/ui";
import { exportCanvas, outName, outTypeFor, resample, type Loaded } from "@/lib/image";

export default function RemoveExif() {
  return <ToolFrame>{(img, reset) => <Inner key={img.url} img={img} onReset={reset} />}</ToolFrame>;
}

function Inner({ img, onReset }: { img: Loaded; onReset: () => void }) {
  const [out, setOut] = useState<Output | null>(null);
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      const type = outTypeFor(img.file.type);
      const c = resample(img.img, img.width, img.height);
      const blob = await exportCanvas(c, type, 0.95);
      setOut({ blob, width: c.width, height: c.height, name: outName(img.file.name, "clean", type) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Workspace img={img} onReset={onReset}
      preview={<img src={img.url} alt="Preview" className="max-h-[70vh] max-w-full object-contain" />}>
      <p className="text-sm text-zinc-500">
        Photos can carry hidden details such as the GPS location, date and phone model. This saves a fresh copy of the
        picture without any of that.
      </p>
      <Button className="w-full" disabled={busy} onClick={run}>{busy ? "Cleaning…" : "Remove hidden data"}</Button>
      {out && <ResultBox out={out} originalSize={img.file.size} />}
    </Workspace>
  );
}
