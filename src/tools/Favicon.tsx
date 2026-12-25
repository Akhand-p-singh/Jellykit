"use client";
import { useState } from "react";
import { ToolFrame } from "@/components/ToolFrame";
import { Workspace } from "@/components/Workspace";
import { Button } from "@/components/ui";
import { canvasToBlob, downloadBlob, fitCanvas, type Loaded } from "@/lib/image";
import { zipBlobs } from "@/lib/zip";

const FILES = [
  { size: 16, name: "favicon-16x16.png" },
  { size: 32, name: "favicon-32x32.png" },
  { size: 48, name: "favicon-48x48.png" },
  { size: 180, name: "apple-touch-icon.png" },
  { size: 192, name: "android-chrome-192x192.png" },
  { size: 512, name: "android-chrome-512x512.png" },
];

// An .ico file is a small header followed by PNG images.
function buildIco(pngs: { size: number; data: Uint8Array }[]) {
  const header = 6 + 16 * pngs.length;
  const buf = new Uint8Array(header + pngs.reduce((a, p) => a + p.data.length, 0));
  const dv = new DataView(buf.buffer);
  dv.setUint16(2, 1, true);
  dv.setUint16(4, pngs.length, true);
  let offset = header;
  pngs.forEach((p, i) => {
    const e = 6 + 16 * i;
    buf[e] = p.size;
    buf[e + 1] = p.size;
    dv.setUint16(e + 4, 1, true);
    dv.setUint16(e + 6, 32, true);
    dv.setUint32(e + 8, p.data.length, true);
    dv.setUint32(e + 12, offset, true);
    buf.set(p.data, offset);
    offset += p.data.length;
  });
  return buf;
}

export default function Favicon() {
  return <ToolFrame>{(img, reset) => <Inner key={img.url} img={img} onReset={reset} />}</ToolFrame>;
}

function Inner({ img, onReset }: { img: Loaded; onReset: () => void }) {
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      const entries: { name: string; blob: Blob }[] = [];
      const ico: { size: number; data: Uint8Array }[] = [];
      for (const f of FILES) {
        const blob = await canvasToBlob(fitCanvas(img.img, f.size, f.size, "cover", "#ffffff"), "image/png");
        entries.push({ name: f.name, blob });
        if (f.size <= 48) ico.push({ size: f.size, data: new Uint8Array(await blob.arrayBuffer()) });
      }
      entries.push({ name: "favicon.ico", blob: new Blob([buildIco(ico) as unknown as BlobPart], { type: "image/x-icon" }) });
      downloadBlob(await zipBlobs(entries), "favicons.zip");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Workspace img={img} onReset={onReset}
      preview={
        <div className="flex items-end gap-4 p-4">
          {[128, 64, 32, 16].map((s) => (
            <img key={s} src={img.url} alt={`${s}px preview`} style={{ width: s, height: s }} className="rounded object-cover" />
          ))}
        </div>
      }>
      <p className="text-sm text-zinc-500">
        Makes a favicon.ico plus PNG icons in 16, 32, 48, 180, 192 and 512 px. A square image works best; other shapes are
        cropped from the center.
      </p>
      <Button className="w-full" disabled={busy} onClick={run}>{busy ? "Creating…" : "⬇ Download icons (ZIP)"}</Button>
    </Workspace>
  );
}
