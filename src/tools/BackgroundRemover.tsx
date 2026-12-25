"use client";
import { useEffect, useRef, useState } from "react";
import { ToolFrame } from "@/components/ToolFrame";
import { Workspace } from "@/components/Workspace";
import { Button, Field, chip } from "@/components/ui";
import { downloadBlob, exportCanvas, makeCanvas, outName, type Loaded } from "@/lib/image";

// The AI library and model load from public CDNs, not from this site.
const TRANSFORMERS = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.6.3";

let loaded: Promise<any> | null = null;

function loadModel() {
  if (!loaded) {
    loaded = (async () => {
      const t = await import(/* webpackIgnore: true */ TRANSFORMERS);
      const model = await t.AutoModel.from_pretrained("Xenova/modnet", { dtype: "fp32" });
      const processor = await t.AutoProcessor.from_pretrained("Xenova/modnet");
      return { t, model, processor };
    })();
    loaded.catch(() => { loaded = null; });
  }
  return loaded;
}

const COLORS = [
  { label: "Transparent", value: "transparent" },
  { label: "White", value: "#ffffff" },
  { label: "Blue", value: "#3b82f6" },
];

export default function BackgroundRemover() {
  return <ToolFrame>{(img, reset) => <Inner key={img.url} img={img} onReset={reset} />}</ToolFrame>;
}

function Inner({ img, onReset }: { img: Loaded; onReset: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [cut, setCut] = useState<HTMLCanvasElement | null>(null);
  const [bg, setBg] = useState("transparent");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c || !cut) return;
    c.width = cut.width;
    c.height = cut.height;
    const ctx = c.getContext("2d")!;
    if (bg !== "transparent") {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, c.width, c.height);
    }
    ctx.drawImage(cut, 0, 0);
  }, [cut, bg]);

  async function run() {
    setError(null);
    setStatus("Loading the AI model (the first time can take a minute)…");
    try {
      const { t, model, processor } = await loadModel();
      setStatus("Removing background…");
      const image = await t.RawImage.fromURL(img.url);
      const { pixel_values } = await processor(image);
      const { output } = await model({ input: pixel_values });
      const mask = await t.RawImage.fromTensor(output[0].mul(255).to("uint8")).resize(img.width, img.height);

      const { c, ctx } = makeCanvas(img.width, img.height);
      ctx.drawImage(img.img, 0, 0);
      const d = ctx.getImageData(0, 0, c.width, c.height);
      const n = Math.min(mask.data.length, c.width * c.height);
      for (let i = 0; i < n; i++) d.data[i * 4 + 3] = mask.data[i];
      ctx.putImageData(d, 0, 0);
      setCut(c);
    } catch {
      setError("Background removal didn't work on this device or browser. Try again, or use Chrome on a computer.");
    } finally {
      setStatus(null);
    }
  }

  async function download() {
    if (!ref.current) return;
    const type = bg === "transparent" ? "image/png" : "image/jpeg";
    downloadBlob(await exportCanvas(ref.current, type, 0.95, bg === "transparent" ? "#ffffff" : bg), outName(img.file.name, "no-bg", type));
  }

  return (
    <Workspace img={img} onReset={onReset}
      preview={cut
        ? <canvas ref={ref} className="h-auto max-h-[70vh] w-auto max-w-full" />
        : <img src={img.url} alt="Preview" className="max-h-[70vh] max-w-full object-contain" />}>
      {!cut && (
        <>
          <p className="text-sm text-zinc-500">Works best on photos of people. The AI runs on your device, so the photo is not uploaded.</p>
          <Button className="w-full" disabled={!!status} onClick={run}>{status ? "Working…" : "Remove background"}</Button>
        </>
      )}
      {status && <p className="text-sm text-zinc-500">{status}</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}
      {cut && (
        <>
          <Field label="New background">
            <div className="flex flex-wrap items-center gap-2">
              {COLORS.map((c) => (
                <button key={c.value} type="button" className={chip(bg === c.value)} onClick={() => setBg(c.value)}>{c.label}</button>
              ))}
              <input type="color" aria-label="Custom color" value={bg === "transparent" ? "#ffffff" : bg}
                onChange={(e) => setBg(e.target.value)} className="h-8 w-12 rounded" />
            </div>
          </Field>
          <Button className="w-full" onClick={download}>⬇ Download {bg === "transparent" ? "PNG" : "JPG"}</Button>
          <p className="text-xs text-zinc-500">For a passport photo: choose White, download, then open the result in Passport Photo Maker.</p>
        </>
      )}
    </Workspace>
  );
}
