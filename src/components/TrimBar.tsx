"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";

const SLOTS = 10;

export function TrimBar({ file, video, duration, start, end, current, onStart, onEnd, onSeek }: {
  file: File;
  video: boolean;
  duration: number;
  start: number;
  end: number;
  current: number;
  onStart: (t: number) => void;
  onEnd: (t: number) => void;
  onSeek: (t: number) => void;
}) {
  const bar = useRef<HTMLDivElement>(null);
  const drag = useRef<"start" | "end" | "seek" | null>(null);
  const [thumbs, setThumbs] = useState<string[]>([]);

  // Build the thumbnail strip with a hidden copy of the video.
  useEffect(() => {
    setThumbs([]);
    if (!video || duration <= 0) return;
    let cancelled = false;
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.preload = "auto";
    v.src = url;

    (async () => {
      try {
        await new Promise<void>((res, rej) => {
          v.onloadeddata = () => res();
          v.onerror = () => rej(new Error("load"));
        });
        const w = 160;
        const h = Math.max(1, Math.round((w * v.videoHeight) / (v.videoWidth || 1)));
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d")!;
        const list: string[] = [];
        for (let i = 0; i < SLOTS && !cancelled; i++) {
          await new Promise<void>((res) => {
            const timer = setTimeout(res, 2500);
            v.onseeked = () => { clearTimeout(timer); res(); };
            v.currentTime = ((i + 0.5) * duration) / SLOTS;
          });
          ctx.drawImage(v, 0, 0, w, h);
          list.push(c.toDataURL("image/jpeg", 0.6));
          if (!cancelled) setThumbs([...list]);
        }
      } catch {
        /* no thumbnails; the bar still works */
      } finally {
        URL.revokeObjectURL(url);
        v.removeAttribute("src");
        v.load();
      }
    })();

    return () => { cancelled = true; };
  }, [file, video, duration]);

  const pct = (t: number) => (Math.min(Math.max(t, 0), duration) / duration) * 100;

  function timeAt(e: PointerEvent<HTMLDivElement>) {
    const r = bar.current!.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * duration;
  }

  function apply(e: PointerEvent<HTMLDivElement>) {
    const t = timeAt(e);
    if (drag.current === "start") onStart(t);
    else if (drag.current === "end") onEnd(t);
    else if (drag.current === "seek") onSeek(t);
  }

  function down(e: PointerEvent<HTMLDivElement>) {
    const r = bar.current!.getBoundingClientRect();
    const x = e.clientX - r.left;
    const toStart = Math.abs(x - (start / duration) * r.width);
    const toEnd = Math.abs(x - (end / duration) * r.width);
    drag.current = Math.min(toStart, toEnd) <= 18 ? (toStart <= toEnd ? "start" : "end") : "seek";
    e.currentTarget.setPointerCapture(e.pointerId);
    apply(e);
  }

  const handle = "absolute inset-y-0 flex w-3 cursor-ew-resize items-center justify-center bg-yellow-400";

  return (
    <div ref={bar}
      onPointerDown={down}
      onPointerMove={(e) => { if (drag.current) apply(e); }}
      onPointerUp={() => { drag.current = null; }}
      onPointerCancel={() => { drag.current = null; }}
      className="relative h-20 w-full cursor-pointer touch-none select-none overflow-hidden rounded-xl bg-zinc-800">
      <div className="absolute inset-0 flex">
        {video
          ? Array.from({ length: SLOTS }, (_, i) =>
              thumbs[i]
                ? <img key={i} src={thumbs[i]} alt="" draggable={false} className="h-full min-w-0 flex-1 object-cover" />
                : <div key={i} className="h-full flex-1 animate-pulse bg-zinc-700" />)
          : <div className="h-full w-full bg-linear-to-r from-violet-700 via-fuchsia-600 to-violet-700" />}
      </div>

      <div className="absolute inset-y-0 left-0 bg-black/65" style={{ width: `${pct(start)}%` }} />
      <div className="absolute inset-y-0 right-0 bg-black/65" style={{ left: `${pct(end)}%` }} />

      <div className="absolute inset-y-0 rounded-lg border-y-4 border-yellow-400"
        style={{ left: `${pct(start)}%`, right: `${100 - pct(end)}%` }}>
        <div className={`${handle} left-0 rounded-l-md`}><span className="h-6 w-0.5 rounded bg-yellow-700" /></div>
        <div className={`${handle} right-0 rounded-r-md`}><span className="h-6 w-0.5 rounded bg-yellow-700" /></div>
      </div>

      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${pct(current)}%` }} />
    </div>
  );
}
