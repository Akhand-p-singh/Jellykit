"use client";
import { useState } from "react";
import ReactCrop, { type PercentCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { ToolFrame } from "@/components/ToolFrame";
import { Workspace } from "@/components/Workspace";
import { ResultBox, useObjectUrl, type Output } from "@/components/Result";
import { Button, Field, Segmented, chip } from "@/components/ui";
import { canvasToBlob, makeCanvas, outName, resample, type Loaded } from "@/lib/image";

// Pixel sizes at 300 DPI (print quality)
const SIZES = [
  { label: "35 × 45 mm", w: 413, h: 531 },
  { label: "2 × 2 inch", w: 600, h: 600 },
  { label: "Stamp 20 × 25 mm", w: 236, h: 295 },
];
const SHEET = { w: 1800, h: 1200 }; // 4 × 6 inch print at 300 DPI

export default function PassportPhoto() {
  return <ToolFrame>{(img, reset) => <Inner key={img.url} img={img} onReset={reset} />}</ToolFrame>;
}

function centered(img: Loaded, aspect: number): PercentCrop {
  const r = img.width / img.height;
  let w = 90;
  let h = (w * r) / aspect;
  if (h > 90) { h = 90; w = (h * aspect) / r; }
  return { unit: "%", width: w, height: h, x: (100 - w) / 2, y: (100 - h) / 2 };
}

function Inner({ img, onReset }: { img: Loaded; onReset: () => void }) {
  const [size, setSize] = useState(SIZES[0]);
  const [layout, setLayout] = useState<"single" | "sheet">("sheet");
  const [crop, setCrop] = useState<PercentCrop>(() => centered(img, SIZES[0].w / SIZES[0].h));
  const [out, setOut] = useState<Output | null>(null);
  const [busy, setBusy] = useState(false);
  const url = useObjectUrl(out?.blob ?? null);

  const cols = Math.floor(SHEET.w / size.w);
  const rows = Math.floor(SHEET.h / size.h);

  async function run() {
    const sw = (crop.width / 100) * img.width;
    const sh = (crop.height / 100) * img.height;
    if (sw < 1 || sh < 1) return;
    setBusy(true);
    try {
      const { c: cut, ctx } = makeCanvas(sw, sh);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, cut.width, cut.height);
      ctx.drawImage(img.img, (crop.x / 100) * img.width, (crop.y / 100) * img.height, sw, sh, 0, 0, cut.width, cut.height);
      const photo = resample(cut, size.w, size.h);
      let final = photo;

      if (layout === "sheet") {
        const { c: sheet, ctx: s } = makeCanvas(SHEET.w, SHEET.h);
        s.fillStyle = "#ffffff";
        s.fillRect(0, 0, SHEET.w, SHEET.h);
        s.strokeStyle = "#cccccc";
        s.lineWidth = 1;
        const gx = (SHEET.w - cols * size.w) / (cols + 1);
        const gy = (SHEET.h - rows * size.h) / (rows + 1);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = Math.round(gx + c * (size.w + gx));
            const y = Math.round(gy + r * (size.h + gy));
            s.drawImage(photo, x, y);
            s.strokeRect(x + 0.5, y + 0.5, size.w - 1, size.h - 1);
          }
        }
        final = sheet;
      }

      const blob = await canvasToBlob(final, "image/jpeg", 0.95);
      setOut({
        blob, width: final.width, height: final.height,
        name: outName(img.file.name, layout === "sheet" ? "passport-sheet" : "passport", "image/jpeg"),
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Workspace img={img} onReset={onReset}
      preview={
        <ReactCrop crop={crop} onChange={(_, pc) => { setCrop(pc); setOut(null); }} aspect={size.w / size.h} keepSelection>
          <img src={img.url} alt="Crop" className="max-h-[70vh] max-w-full" />
        </ReactCrop>
      }>
      <Field label="Photo size">
        <div className="flex flex-wrap gap-2">
          {SIZES.map((s) => (
            <button key={s.label} type="button" className={chip(s.label === size.label)}
              onClick={() => { setSize(s); setCrop(centered(img, s.w / s.h)); setOut(null); }}>
              {s.label}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Output">
        <Segmented value={layout} onChange={(v) => { setLayout(v); setOut(null); }}
          options={[{ label: `Print sheet (${cols * rows} copies)`, value: "sheet" }, { label: "Single photo", value: "single" }]} />
      </Field>
      <p className="text-xs text-zinc-500">
        Drag the box so the face is centered. The print sheet is 4 × 6 inch, a standard photo print size.
      </p>
      <Button className="w-full" disabled={busy} onClick={run}>{busy ? "Creating…" : "Create passport photo"}</Button>
      {url && <img src={url} alt="Result" className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700" />}
      {out && <ResultBox out={out} originalSize={img.file.size} />}
    </Workspace>
  );
}
