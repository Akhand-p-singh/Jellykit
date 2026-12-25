"use client";
import { useRef, useState } from "react";
import { FileDrop } from "@/components/FileDrop";
import { TrimBar } from "@/components/TrimBar";
import { useObjectUrl } from "@/components/Result";
import { Button, Field, Panel, inputCls } from "@/components/ui";
import { downloadBlob, formatBytes } from "@/lib/image";
import { ext, runFFmpeg, type Built } from "@/lib/ffmpeg";

type Opts = Record<string, string>;
type FieldDef = { key: string; label: string; def: string; hint?: string; options?: [string, string][] };
type Mode = {
  input: "video" | "audio";
  output: "video" | "audio" | "image";
  multiple?: boolean;
  trim?: boolean; // shows the trim timeline; values are kept in seconds
  fields: FieldDef[];
  validate?: (o: Opts) => string | null;
  build: (o: Opts, names: string[], files: File[]) => Built;
};

const MIME: Record<string, string> = {
  mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime", mkv: "video/x-matroska",
  mp3: "audio/mpeg", wav: "audio/wav", m4a: "audio/mp4", ogg: "audio/ogg", gif: "image/gif",
};
const mime = (e: string) => MIME[e] ?? "application/octet-stream";

function secs(s: string) {
  const parts = s.trim().split(":").map(Number);
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return NaN;
  return parts.reduce((a, n) => a * 60 + n, 0);
}

function clock(t: number) {
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${(t % 60).toFixed(1).padStart(4, "0")}`;
}

const X264 = ["-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p"];
const AAC = ["-c:a", "aac", "-b:a", "128k"];
const EVEN = "scale=trunc(iw/2)*2:trunc(ih/2)*2";
const mp3 = (rate: string) => ["-vn", "-c:a", "libmp3lame", "-b:a", rate];

const START: FieldDef = { key: "start", label: "Start", def: "0:00", hint: "min:sec" };
const trimCheck = (o: Opts) =>
  Number(o.start) >= 0 && Number(o.end) > Number(o.start) ? null : "The end must be after the start.";

const MODES: Record<string, Mode> = {
  "video-compress": {
    input: "video", output: "video",
    fields: [
      { key: "crf", label: "Quality", def: "28", options: [["24", "High quality (bigger file)"], ["28", "Balanced"], ["33", "Smallest file"]] },
      { key: "h", label: "Resolution", def: "0", options: [["0", "Keep original"], ["720", "720p"], ["480", "480p"], ["360", "360p"]] },
    ],
    build: (o, n) => ({
      args: ["-i", n[0], "-vf", o.h === "0" ? EVEN : `scale=-2:'min(${o.h},ih)'`, ...X264, "-crf", o.crf, ...AAC, "-movflags", "+faststart", "out.mp4"],
      out: "out.mp4", mime: mime("mp4"),
    }),
  },
  "video-trim": {
    input: "video", output: "video", trim: true,
    fields: [],
    validate: trimCheck,
    build: (o, n, f) => {
      const e = ext(f[0].name);
      return {
        args: ["-ss", o.start, "-to", o.end, "-i", n[0], "-c", "copy", "-avoid_negative_ts", "make_zero", `out.${e}`],
        out: `out.${e}`, mime: mime(e),
      };
    },
  },
  "video-to-mp3": {
    input: "video", output: "audio",
    fields: [{ key: "rate", label: "Audio quality", def: "192k", options: [["128k", "Normal (128 kbps)"], ["192k", "Good (192 kbps)"], ["320k", "Best (320 kbps)"]] }],
    build: (o, n) => ({ args: ["-i", n[0], ...mp3(o.rate), "out.mp3"], out: "out.mp3", mime: mime("mp3") }),
  },
  "video-convert": {
    input: "video", output: "video",
    fields: [{ key: "fmt", label: "Convert to", def: "mp4", options: [["mp4", "MP4"], ["webm", "WebM"], ["mov", "MOV"], ["mkv", "MKV"]] }],
    build: (o, n) => ({
      args: o.fmt === "webm"
        ? ["-i", n[0], "-c:v", "libvpx", "-b:v", "1M", "-c:a", "libvorbis", "out.webm"]
        : ["-i", n[0], "-vf", EVEN, ...X264, "-crf", "23", ...AAC, `out.${o.fmt}`],
      out: `out.${o.fmt}`, mime: mime(o.fmt),
    }),
  },
  "video-to-gif": {
    input: "video", output: "image",
    fields: [
      START,
      { key: "dur", label: "Length (seconds)", def: "5", hint: "1 to 20" },
      { key: "w", label: "Width", def: "480", options: [["320", "Small (320 px)"], ["480", "Medium (480 px)"], ["640", "Large (640 px)"]] },
    ],
    validate: (o) => {
      if (Number.isNaN(secs(o.start))) return "Start time isn't valid.";
      const d = Number(o.dur);
      return d >= 1 && d <= 20 ? null : "Length must be between 1 and 20 seconds.";
    },
    build: (o, n) => ({
      args: ["-ss", String(secs(o.start)), "-t", o.dur, "-i", n[0], "-vf", `fps=10,scale=${o.w}:-1:flags=lanczos`, "out.gif"],
      out: "out.gif", mime: mime("gif"),
    }),
  },
  "video-mute": {
    input: "video", output: "video",
    fields: [],
    build: (_o, n, f) => {
      const e = ext(f[0].name);
      return { args: ["-i", n[0], "-c:v", "copy", "-an", `out.${e}`], out: `out.${e}`, mime: mime(e) };
    },
  },
  "video-edit": {
    input: "video", output: "video",
    fields: [
      { key: "rot", label: "Rotate", def: "", options: [["", "Don't rotate"], ["transpose=1", "90° right"], ["transpose=2", "90° left"], ["hflip,vflip", "180°"]] },
      { key: "crop", label: "Crop to shape", def: "", options: [
        ["", "Don't crop"],
        ["crop='min(iw,ih)':'min(iw,ih)'", "Square (1:1)"],
        ["crop='min(iw,ih*9/16)':'min(ih,iw*16/9)'", "Tall (9:16)"],
        ["crop='min(iw,ih*16/9)':'min(ih,iw*9/16)'", "Wide (16:9)"],
      ] },
      { key: "h", label: "Resize", def: "0", options: [["0", "Keep size"], ["1080", "1080p"], ["720", "720p"], ["480", "480p"]] },
    ],
    build: (o, n) => ({
      args: ["-i", n[0], "-vf", [o.rot, o.crop, o.h === "0" ? EVEN : `scale=-2:${o.h}`].filter(Boolean).join(","), ...X264, "-crf", "23", ...AAC, "out.mp4"],
      out: "out.mp4", mime: mime("mp4"),
    }),
  },
  "audio-trim": {
    input: "audio", output: "audio", trim: true,
    fields: [],
    validate: trimCheck,
    build: (o, n) => ({
      args: ["-ss", o.start, "-to", o.end, "-i", n[0], ...mp3("192k"), "out.mp3"],
      out: "out.mp3", mime: mime("mp3"),
    }),
  },
  "audio-convert": {
    input: "audio", output: "audio",
    fields: [{ key: "fmt", label: "Convert to", def: "mp3", options: [["mp3", "MP3"], ["wav", "WAV"], ["m4a", "M4A"], ["ogg", "OGG"]] }],
    build: (o, n) => {
      const codec: Record<string, string[]> = {
        mp3: ["-c:a", "libmp3lame", "-b:a", "192k"],
        wav: ["-c:a", "pcm_s16le"],
        m4a: ["-c:a", "aac", "-b:a", "192k"],
        ogg: ["-c:a", "libvorbis", "-q:a", "5"],
      };
      return { args: ["-i", n[0], "-vn", ...codec[o.fmt], `out.${o.fmt}`], out: `out.${o.fmt}`, mime: mime(o.fmt) };
    },
  },
  "audio-compress": {
    input: "audio", output: "audio",
    fields: [{ key: "rate", label: "Target quality", def: "96k", options: [["128k", "Good (128 kbps)"], ["96k", "Smaller (96 kbps)"], ["64k", "Small (64 kbps)"], ["32k", "Voice only (32 kbps)"]] }],
    build: (o, n) => ({ args: ["-i", n[0], ...mp3(o.rate), "out.mp3"], out: "out.mp3", mime: mime("mp3") }),
  },
  "audio-join": {
    input: "audio", output: "audio", multiple: true,
    fields: [],
    build: (_o, n) => ({
      args: [
        ...n.flatMap((x) => ["-i", x]),
        "-filter_complex", `${n.map((_, i) => `[${i}:a]`).join("")}concat=n=${n.length}:v=0:a=1[out]`,
        "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "192k", "out.mp3",
      ],
      out: "out.mp3", mime: mime("mp3"),
    }),
  },
  "audio-volume": {
    input: "audio", output: "audio",
    fields: [{ key: "vol", label: "Volume (%)", def: "150", hint: "100 = no change" }],
    validate: (o) => (Number(o.vol) >= 10 && Number(o.vol) <= 400 ? null : "Volume must be between 10 and 400."),
    build: (o, n) => ({
      args: ["-i", n[0], "-vn", "-filter:a", `volume=${Number(o.vol) / 100}`, "-c:a", "libmp3lame", "-b:a", "192k", "out.mp3"],
      out: "out.mp3", mime: mime("mp3"),
    }),
  },
};

const timeBox = "rounded-lg border border-zinc-300 px-3 py-1.5 font-mono text-sm dark:border-zinc-700";

export default function MediaTool({ preset }: { preset?: string }) {
  const mode = MODES[preset ?? ""] ?? MODES["video-compress"];
  const player = useRef<HTMLMediaElement | null>(null);
  const stopAt = useRef<number | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [opts, setOpts] = useState<Opts>(() => ({
    ...Object.fromEntries(mode.fields.map((f) => [f.key, f.def])),
    ...(mode.trim ? { start: "0", end: "30" } : {}),
  }));
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [out, setOut] = useState<{ blob: Blob; name: string } | null>(null);
  const inUrl = useObjectUrl(files[0] ?? null);
  const outUrl = useObjectUrl(out?.blob ?? null);

  const ready = mode.multiple ? files.length >= 2 : files.length === 1;
  const totalSize = files.reduce((a, f) => a + f.size, 0);
  const start = Number(opts.start) || 0;
  const end = Number(opts.end) || 0;

  function add(list: File[]) {
    setFiles((old) => (mode.multiple ? [...old, ...list] : [list[0]]));
    setDuration(0);
    setCurrent(0);
    setOut(null);
    setError(null);
  }

  function clearFile() {
    setFiles([]);
    setDuration(0);
    setCurrent(0);
    setOut(null);
    setError(null);
  }

  function onMeta(d: number) {
    if (!mode.trim || !Number.isFinite(d) || d <= 0) return;
    const len = Math.floor(d * 10) / 10;
    setDuration(len);
    setOpts((o) => ({ ...o, start: "0", end: String(len) }));
  }

  function seek(t: number) {
    stopAt.current = null;
    if (player.current) player.current.currentTime = t;
    setCurrent(t);
  }

  function setStart(v: number) {
    const s = Math.max(0, Math.min(v, end - 0.1));
    setOpts((o) => ({ ...o, start: s.toFixed(1) }));
    seek(s);
  }

  function setEnd(v: number) {
    const e = Math.min(duration, Math.max(v, start + 0.1));
    setOpts((o) => ({ ...o, end: e.toFixed(1) }));
    seek(e);
  }

  function playSelection() {
    const p = player.current;
    if (!p) return;
    p.currentTime = start;
    stopAt.current = end;
    p.play().catch(() => {});
  }

  function onTime(t: number) {
    if (!mode.trim) return;
    setCurrent(t);
    if (stopAt.current !== null && t >= stopAt.current) {
      player.current?.pause();
      stopAt.current = null;
    }
  }

  async function run() {
    const problem = mode.validate?.(opts) ?? null;
    if (problem) { setError(problem); return; }
    setError(null);
    setOut(null);
    setStatus("Loading the engine (the first time takes a little longer)…");
    try {
      const blob = await runFFmpeg(
        files,
        (names) => mode.build(opts, names, files),
        (p) => setStatus(p > 0 && p <= 1 ? `Working… ${Math.round(p * 100)}%` : "Working…")
      );
      if (!blob.size) throw new Error("empty");
      const base = files[0].name.replace(/\.[^.]+$/, "") || "file";
      const outExt = Object.keys(MIME).find((k) => MIME[k] === blob.type) ?? ext(files[0].name);
      setOut({ blob, name: `${base}-pixydeck.${outExt}` });
    } catch {
      setError("That didn't work. The file may be too large, or in a format this tool can't read.");
    } finally {
      setStatus(null);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <Panel className="space-y-4">
        {(mode.multiple || !files.length) && (
          <FileDrop
            accept={mode.input === "video" ? "video/*,.mkv,.mov" : "audio/*,video/*"}
            multiple={mode.multiple}
            label={mode.multiple ? "Drop audio files here or click to choose" : `Drop ${mode.input === "video" ? "a video" : "an audio file"} here or click to choose`}
            hint="The file stays on your device. Nothing is uploaded."
            onFiles={add} />
        )}
        {mode.multiple && files.length > 0 && (
          <ol className="space-y-2 text-sm">
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 px-3 py-2 dark:border-zinc-700">
                <span className="min-w-0 truncate">{i + 1}. {f.name}</span>
                <button type="button" aria-label="Remove" className="text-red-500"
                  onClick={() => { setFiles((l) => l.filter((_, j) => j !== i)); setOut(null); }}>✕</button>
              </li>
            ))}
          </ol>
        )}
        {!mode.multiple && files[0] && (
          <>
            {inUrl && (mode.input === "video" ? (
              <video ref={(el) => { player.current = el; }} src={inUrl} controls playsInline
                onLoadedMetadata={(e) => onMeta(e.currentTarget.duration)}
                onTimeUpdate={(e) => onTime(e.currentTarget.currentTime)}
                className="max-h-[55vh] w-full rounded-lg bg-black" />
            ) : (
              <audio ref={(el) => { player.current = el; }} src={inUrl} controls
                onLoadedMetadata={(e) => onMeta(e.currentTarget.duration)}
                onTimeUpdate={(e) => onTime(e.currentTarget.currentTime)}
                className="w-full" />
            ))}

            {mode.trim && duration > 0 && (
              <>
                <TrimBar file={files[0]} video={mode.input === "video"} duration={duration}
                  start={start} end={end} current={current}
                  onStart={setStart} onEnd={setEnd} onSeek={seek} />
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                  <span className="text-zinc-500">Cut from</span>
                  <span className={timeBox}>{clock(start)}</span>
                  <span className="text-zinc-500">to</span>
                  <span className={timeBox}>{clock(end)}</span>
                  <span className="text-zinc-500">
                    Final output: <span className="font-semibold text-zinc-900 dark:text-zinc-100">{clock(Math.max(0, end - start))}</span>
                  </span>
                  <Button variant="ghost" className="ml-auto" onClick={playSelection}>▶ Play selection</Button>
                </div>
                <p className="text-xs text-zinc-500">Drag the yellow handles to choose the part to keep. Click the strip to jump to a moment.</p>
              </>
            )}

            <div className="flex items-center justify-between gap-3 text-sm">
              <div className="min-w-0">
                <p className="truncate font-medium">{files[0].name}</p>
                <p className="text-zinc-500">{formatBytes(files[0].size)}</p>
              </div>
              <Button variant="ghost" onClick={clearFile}>Change</Button>
            </div>
          </>
        )}
      </Panel>

      <Panel className="space-y-5 self-start">
        {mode.trim && duration === 0 && files.length > 0 && (
          <>
            <p className="text-sm text-zinc-500">The length of this file couldn't be read, so type the times in seconds.</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Start (sec)">
                <input type="number" min={0} value={opts.start} onChange={(e) => setOpts({ ...opts, start: e.target.value })} className={inputCls} />
              </Field>
              <Field label="End (sec)">
                <input type="number" min={0} value={opts.end} onChange={(e) => setOpts({ ...opts, end: e.target.value })} className={inputCls} />
              </Field>
            </div>
          </>
        )}
        {mode.trim && !files.length && <p className="text-sm text-zinc-500">Choose a file and the trim timeline will appear under the player.</p>}
        {mode.trim && duration > 0 && (
          <p className="text-sm text-zinc-500">
            Keeping <span className="font-semibold text-zinc-900 dark:text-zinc-100">{clock(Math.max(0, end - start))}</span> of {clock(duration)}.
          </p>
        )}

        {mode.fields.map((f) => (
          <Field key={f.key} label={f.label} hint={f.hint}>
            {f.options ? (
              <select value={opts[f.key]} onChange={(e) => setOpts({ ...opts, [f.key]: e.target.value })} className={inputCls}>
                {f.options.map(([value, label]) => <option key={label} value={value}>{label}</option>)}
              </select>
            ) : (
              <input value={opts[f.key]} onChange={(e) => setOpts({ ...opts, [f.key]: e.target.value })} className={inputCls} />
            )}
          </Field>
        ))}
        {mode.multiple && <p className="text-sm text-zinc-500">Add two or more files. They are joined in the order shown.</p>}
        {totalSize > 300 * 1024 * 1024 && (
          <p className="text-sm text-amber-600 dark:text-amber-400">This is a large file. It may be slow, or fail on phones.</p>
        )}
        <Button className="w-full" disabled={!!status || !ready} onClick={run}>{status ? "Working…" : mode.trim ? "Export" : "Start"}</Button>
        {status && <p className="text-sm text-zinc-500">{status} Keep this tab open.</p>}
        {error && <p className="text-sm text-red-500">{error}</p>}
        {out && outUrl && (
          <div className="space-y-3 rounded-xl bg-violet-50 p-4 dark:bg-violet-950/40">
            {mode.output === "video" && <video src={outUrl} controls className="w-full rounded-lg bg-black" />}
            {mode.output === "audio" && <audio src={outUrl} controls className="w-full" />}
            {mode.output === "image" && <img src={outUrl} alt="Result" className="w-full rounded-lg" />}
            <p className="text-sm">
              <span className="text-zinc-500">New size: </span>
              <span className="font-semibold">{formatBytes(out.blob.size)}</span>
              <span className="text-zinc-500"> (was {formatBytes(totalSize)})</span>
            </p>
            <Button className="w-full" onClick={() => downloadBlob(out.blob, out.name)}>⬇ Download</Button>
          </div>
        )}
      </Panel>
    </div>
  );
}
