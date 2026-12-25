"use client";
import { useState } from "react";
import { FileDrop } from "@/components/FileDrop";
import { Button, Panel } from "@/components/ui";
import { canvasToBlob, downloadBlob, makeCanvas } from "@/lib/image";
import { zipBlobs } from "@/lib/zip";

// The PDF reader loads from a public CDN, not from this site.
const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.min.mjs";
const WORKER = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.worker.min.mjs";
const MAX_PAGES = 50;

type Page = { n: number; blob: Blob; url: string };

export default function PdfToImages() {
  const [pages, setPages] = useState<Page[]>([]);
  const [name, setName] = useState("document");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function open(files: File[]) {
    const file = files[0];
    pages.forEach((p) => URL.revokeObjectURL(p.url));
    setPages([]);
    setError(null);
    setStatus("Opening PDF…");
    setName(file.name.replace(/\.pdf$/i, "") || "document");
    try {
      const pdfjs = await import(/* webpackIgnore: true */ PDFJS);
      pdfjs.GlobalWorkerOptions.workerSrc = WORKER;
      const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      const total = Math.min(doc.numPages, MAX_PAGES);
      const out: Page[] = [];
      for (let n = 1; n <= total; n++) {
        setStatus(`Converting page ${n} of ${total}…`);
        const page = await doc.getPage(n);
        const viewport = page.getViewport({ scale: 2 });
        const { c, ctx } = makeCanvas(viewport.width, viewport.height);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, c.width, c.height);
        await page.render({ canvasContext: ctx, viewport }).promise;
        const blob = await canvasToBlob(c, "image/jpeg", 0.92);
        out.push({ n, blob, url: URL.createObjectURL(blob) });
      }
      setPages(out);
      if (doc.numPages > MAX_PAGES) setError(`Only the first ${MAX_PAGES} pages were converted.`);
    } catch {
      setError("Couldn't open this PDF. It may be password-protected or damaged.");
    } finally {
      setStatus(null);
    }
  }

  async function downloadAll() {
    const zip = await zipBlobs(pages.map((p) => ({ name: `${name}-page-${p.n}.jpg`, blob: p.blob })));
    downloadBlob(zip, `${name}-pages.zip`);
  }

  return (
    <Panel className="space-y-5">
      <FileDrop accept="application/pdf,.pdf" label="Drop a PDF here or click to choose"
        hint="Each page becomes a JPG. The PDF is not uploaded." onFiles={open} />
      {status && <p className="text-sm text-zinc-500">{status}</p>}
      {error && <p className="text-sm text-amber-600 dark:text-amber-400">{error}</p>}
      {pages.length > 0 && (
        <>
          <Button onClick={downloadAll}>⬇ Download all ({pages.length}) as ZIP</Button>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {pages.map((p) => (
              <div key={p.n} className="space-y-2">
                <img src={p.url} alt={`Page ${p.n}`} className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700" />
                <Button variant="ghost" className="w-full" onClick={() => downloadBlob(p.blob, `${name}-page-${p.n}.jpg`)}>
                  Page {p.n}
                </Button>
              </div>
            ))}
          </div>
        </>
      )}
    </Panel>
  );
}
