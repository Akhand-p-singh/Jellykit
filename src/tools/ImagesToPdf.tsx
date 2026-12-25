"use client";
import { useState } from "react";
import { MultiLayout, useImageList } from "@/components/ImageList";
import { Button, Field, Segmented } from "@/components/ui";
import { canvasToBlob, downloadBlob, flatten, resample } from "@/lib/image";

export default function ImagesToPdf() {
  const list = useImageList();
  const [page, setPage] = useState<"a4" | "fit">("a4");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const pdf = await PDFDocument.create();
      for (const it of list.items) {
        const s = Math.min(1, 2000 / Math.max(it.width, it.height));
        const c = flatten(resample(it.img, it.width * s, it.height * s), "image/jpeg");
        const blob = await canvasToBlob(c, "image/jpeg", 0.9);
        const jpg = await pdf.embedJpg(await blob.arrayBuffer());
        if (page === "a4") {
          const landscape = c.width > c.height;
          const W = landscape ? 841.89 : 595.28;
          const H = landscape ? 595.28 : 841.89;
          const m = 24;
          const k = Math.min((W - 2 * m) / c.width, (H - 2 * m) / c.height);
          const w = c.width * k;
          const h = c.height * k;
          pdf.addPage([W, H]).drawImage(jpg, { x: (W - w) / 2, y: (H - h) / 2, width: w, height: h });
        } else {
          pdf.addPage([c.width, c.height]).drawImage(jpg, { x: 0, y: 0, width: c.width, height: c.height });
        }
      }
      const bytes = await pdf.save();
      downloadBlob(new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), "pixydeck.pdf");
    } catch {
      setError("Couldn't create the PDF. Try with fewer images.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <MultiLayout list={list}>
      <Field label="Page size">
        <Segmented value={page} onChange={setPage}
          options={[{ label: "A4", value: "a4" }, { label: "Same as image", value: "fit" }]} />
      </Field>
      <p className="text-sm text-zinc-500">Each image becomes one page, in the order shown. Use the arrows to reorder.</p>
      <Button className="w-full" disabled={busy || !list.items.length} onClick={run}>
        {busy ? "Creating PDF…" : `Create PDF (${list.items.length} page${list.items.length === 1 ? "" : "s"})`}
      </Button>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </MultiLayout>
  );
}
