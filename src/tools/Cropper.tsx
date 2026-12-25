"use client";
import { useState } from "react";
import ReactCrop, { type PercentCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { ToolFrame } from "@/components/ToolFrame";
import { Workspace } from "@/components/Workspace";
import { ResultBox, type Output } from "@/components/Result";
import { Button, Field, chip } from "@/components/ui";
import { exportCanvas, makeCanvas, outName, outTypeFor, type Loaded } from "@/lib/image";

const RATIOS: { label: string; value?: number }[] = [
  { label: "Free" }, { label: "1:1", value: 1 }, { label: "4:5", value: 4 / 5 }, { label: "3:4", value: 3 / 4 },
  { label: "4:3", value: 4 / 3 }, { label: "16:9", value: 16 / 9 }, { label: "9:16", value: 9 / 16 }, { label: "Passport", value: 35 / 45 },
];

export default function Cropper() {
  return <ToolFrame>{(img, reset) => <Inner key={img.url} img={img} onReset={reset} />}</ToolFrame>;
}

function initial(img: Loaded, aspect?: number): PercentCrop {
  if (!aspect) return { unit: "%", x: 5, y: 5, width: 90, height: 90 };
  const r = img.width / img.height;
  let w = 90;
  let h = (w * r) / aspect;
  if (h > 90) { h = 90; w = (h * aspect) / r; }
  return { unit: "%", width: w, height: h, x: (100 - w) / 2, y: (100 - h) / 2 };
}

function Inner({ img, onReset }: { img: Loaded; onReset: () => void }) {
  const [ratio, setRatio] = useState(RATIOS[0]);
  const [circle, setCircle] = useState(false);
  const [crop, setCrop] = useState<PercentCrop>(() => initial(img));
  const [out, setOut] = useState<Output | null>(null);
  const [busy, setBusy] = useState(false);

  const aspect = circle ? 1 : ratio.value;
  const pxW = Math.round((crop.width / 100) * img.width);
  const pxH = Math.round((crop.height / 100) * img.height);

  const pickRatio = (r: (typeof RATIOS)[number]) => { setRatio(r); setCircle(false); setCrop(initial(img, r.value)); setOut(null); };
  const toggleCircle = () => { const next = !circle; setCircle(next); setCrop(initial(img, next ? 1 : ratio.value)); setOut(null); };

  async function run() {
    if (pxW < 1 || pxH < 1) return;
    setBusy(true);
    try {
      const sx = (crop.x / 100) * img.width;
      const sy = (crop.y / 100) * img.height;
      const { c, ctx } = makeCanvas(pxW, pxH);
      if (circle) {
        ctx.beginPath();
        ctx.ellipse(c.width / 2, c.height / 2, c.width / 2, c.height / 2, 0, 0, Math.PI * 2);
        ctx.clip();
      }
      ctx.drawImage(img.img, sx, sy, pxW, pxH, 0, 0, c.width, c.height);
      const type = circle ? "image/png" : outTypeFor(img.file.type);
      const blob = await exportCanvas(c, type, 0.92);
      setOut({ blob, width: c.width, height: c.height, name: outName(img.file.name, "cropped", type) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Workspace img={img} onReset={onReset}
      preview={
        <ReactCrop crop={crop} onChange={(_, pc) => { setCrop(pc); setOut(null); }} aspect={aspect} circularCrop={circle} keepSelection ruleOfThirds>
          <img src={img.url} alt="Crop" className="max-h-[70vh] max-w-full" />
        </ReactCrop>
      }>
      <Field label="Aspect ratio">
        <div className="flex flex-wrap gap-2">
          {RATIOS.map((r) => (
            <button key={r.label} type="button" onClick={() => pickRatio(r)} className={chip(!circle && r.label === ratio.label)}>{r.label}</button>
          ))}
          <button type="button" onClick={toggleCircle} className={chip(circle)}>⭕ Circle</button>
        </div>
      </Field>
      <p className="text-sm text-zinc-500">Selection: {pxW} × {pxH} px</p>
      <Button className="w-full" disabled={busy} onClick={run}>{busy ? "Cropping…" : "Crop image"}</Button>
      {out && <ResultBox out={out} originalSize={img.file.size} />}
    </Workspace>
  );
}
