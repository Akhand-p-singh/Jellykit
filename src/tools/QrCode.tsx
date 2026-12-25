"use client";
import { useEffect, useState } from "react";
import { toDataURL } from "qrcode";
import { Button, Field, Panel, inputCls } from "@/components/ui";
import { downloadBlob } from "@/lib/image";

export default function QrCode() {
  const [text, setText] = useState("https://pixydeck.vercel.app");
  const [dark, setDark] = useState("#000000");
  const [light, setLight] = useState("#ffffff");
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!text.trim()) { setUrl(null); return; }
    let cancelled = false;
    toDataURL(text, { width: 800, margin: 2, errorCorrectionLevel: "M", color: { dark, light } })
      .then((u) => { if (!cancelled) setUrl(u); })
      .catch(() => { if (!cancelled) setUrl(null); });
    return () => { cancelled = true; };
  }, [text, dark, light]);

  async function download() {
    if (!url) return;
    downloadBlob(await (await fetch(url)).blob(), "qr-code.png");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <Panel className="flex min-h-[320px] items-center justify-center">
        {url
          ? <img src={url} alt="QR code" className="h-auto w-full max-w-sm rounded-lg" />
          : <p className="text-sm text-zinc-500">Type something to make a QR code.</p>}
      </Panel>
      <Panel className="space-y-5 self-start">
        <Field label="Link or text">
          <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} className={inputCls} />
        </Field>
        <div className="flex items-center gap-4 text-sm">
          <label className="flex items-center gap-2">
            Code <input type="color" value={dark} onChange={(e) => setDark(e.target.value)} className="h-8 w-12 rounded" />
          </label>
          <label className="flex items-center gap-2">
            Background <input type="color" value={light} onChange={(e) => setLight(e.target.value)} className="h-8 w-12 rounded" />
          </label>
        </div>
        <p className="text-xs text-zinc-500">Keep the code dark and the background light, or some phones won't scan it.</p>
        <Button className="w-full" disabled={!url} onClick={download}>⬇ Download PNG</Button>
      </Panel>
    </div>
  );
}
