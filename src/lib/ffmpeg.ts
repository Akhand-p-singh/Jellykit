import type { FFmpeg } from "@ffmpeg/ffmpeg";

// The 30 MB engine loads from a public CDN, not from this site.
const CORE = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd";

let instance: Promise<FFmpeg> | null = null;

export function getFFmpeg() {
  if (!instance) {
    instance = (async () => {
      const { FFmpeg } = await import("@ffmpeg/ffmpeg");
      const { toBlobURL } = await import("@ffmpeg/util");
      const ff = new FFmpeg();
      await ff.load({
        coreURL: await toBlobURL(`${CORE}/ffmpeg-core.js`, "text/javascript"),
        wasmURL: await toBlobURL(`${CORE}/ffmpeg-core.wasm`, "application/wasm"),
      });
      return ff;
    })();
    instance.catch(() => { instance = null; });
  }
  return instance;
}

export function ext(name: string, fallback = "mp4") {
  const m = /\.([a-z0-9]+)$/i.exec(name);
  return m ? m[1].toLowerCase() : fallback;
}

export type Built = { args: string[]; out: string; mime: string };

export async function runFFmpeg(
  files: File[],
  build: (names: string[]) => Built,
  onProgress?: (p: number) => void
): Promise<Blob> {
  const ff = await getFFmpeg();
  const { fetchFile } = await import("@ffmpeg/util");
  const names = files.map((f, i) => `in${i}.${ext(f.name)}`);
  const job = build(names);
  const listener = ({ progress }: { progress: number }) => onProgress?.(progress);
  ff.on("progress", listener);
  try {
    for (let i = 0; i < files.length; i++) await ff.writeFile(names[i], await fetchFile(files[i]));
    const code = await ff.exec(job.args);
    if (code !== 0) throw new Error("ffmpeg failed");
    const data = await ff.readFile(job.out);
    return new Blob([data as unknown as BlobPart], { type: job.mime });
  } finally {
    ff.off("progress", listener);
    for (const n of [...names, job.out]) {
      try { await ff.deleteFile(n); } catch { /* file may not exist */ }
    }
  }
}
