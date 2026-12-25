"use client";
import { useRef, useState } from "react";
import { FileDrop } from "@/components/FileDrop";
import { useObjectUrl } from "@/components/Result";
import { Button, Panel } from "@/components/ui";
import { canvasToBlob, downloadBlob, makeCanvas } from "@/lib/image";

type Shot = { url: string; blob: Blob; name: string };

export default function VideoFrame() {
  const ref = useRef<HTMLVideoElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [shots, setShots] = useState<Shot[]>([]);
  const url = useObjectUrl(file);

  async function capture() {
    const v = ref.current;
    if (!v || !v.videoWidth) return;
    const { c, ctx } = makeCanvas(v.videoWidth, v.videoHeight);
    ctx.drawImage(v, 0, 0, c.width, c.height);
    const blob = await canvasToBlob(c, "image/jpeg", 0.95);
    const name = `frame-${v.currentTime.toFixed(1)}s.jpg`;
    setShots((s) => [{ url: URL.createObjectURL(blob), blob, name }, ...s]);
  }

  return (
    <Panel className="space-y-5">
      {!file && (
        <FileDrop accept="video/*,.mkv,.mov" label="Drop a video here or click to choose"
          hint="The video stays on your device." onFiles={(f) => setFile(f[0])} />
      )}
      {file && url && (
        <>
          <video ref={ref} src={url} controls playsInline className="max-h-[60vh] w-full rounded-lg bg-black" />
          <p className="text-sm text-zinc-500">Pause the video on the moment you want, then capture it.</p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={capture}>📸 Capture this frame</Button>
            <Button variant="ghost" onClick={() => { setFile(null); setShots([]); }}>Change video</Button>
          </div>
        </>
      )}
      {shots.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {shots.map((s) => (
            <div key={s.url} className="space-y-2">
              <img src={s.url} alt={s.name} className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700" />
              <Button variant="ghost" className="w-full" onClick={() => downloadBlob(s.blob, s.name)}>⬇ Download</Button>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}
