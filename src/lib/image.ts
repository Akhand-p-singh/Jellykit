export type OutType = "image/jpeg" | "image/png" | "image/webp";
export type Fit = "stretch" | "cover" | "contain";
export type Loaded = {
  img: HTMLImageElement;
  url: string;
  file: File;
  width: number;
  height: number;
  downscaled: boolean;
};

// iOS Safari can't handle canvases larger than about 16.7 megapixels
const MAX_AREA = 16_000_000;

export function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  return { c, ctx };
}

function sizeOf(src: HTMLImageElement | HTMLCanvasElement) {
  return src instanceof HTMLImageElement
    ? { w: src.naturalWidth, h: src.naturalHeight }
    : { w: src.width, h: src.height };
}

/** High-quality resize: halves step by step to avoid jagged downscaling. */
export function resample(src: HTMLImageElement | HTMLCanvasElement, w: number, h: number) {
  const W = Math.max(1, Math.round(w));
  const H = Math.max(1, Math.round(h));
  let cur: HTMLImageElement | HTMLCanvasElement = src;
  let { w: cw, h: ch } = sizeOf(src);
  while (cw / 2 >= W && ch / 2 >= H) {
    const { c, ctx } = makeCanvas(cw / 2, ch / 2);
    ctx.drawImage(cur, 0, 0, c.width, c.height);
    cur = c;
    cw = c.width;
    ch = c.height;
  }
  const { c, ctx } = makeCanvas(W, H);
  ctx.drawImage(cur, 0, 0, W, H);
  return c;
}

export function fitCanvas(img: HTMLImageElement, w: number, h: number, fit: Fit, bg: string) {
  const W = Math.max(1, Math.round(w));
  const H = Math.max(1, Math.round(h));
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (fit === "stretch") return resample(img, W, H);
  if (fit === "cover") {
    const s = Math.max(W / iw, H / ih);
    const sw = W / s;
    const sh = H / s;
    const { c, ctx } = makeCanvas(sw, sh);
    ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, c.width, c.height);
    return resample(c, W, H);
  }
  const s = Math.min(W / iw, H / ih);
  const scaled = resample(img, iw * s, ih * s);
  const { c, ctx } = makeCanvas(W, H);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(scaled, Math.round((W - scaled.width) / 2), Math.round((H - scaled.height) / 2));
  return c;
}

/** JPEG has no transparency, so paint a background first. */
export function flatten(c: HTMLCanvasElement, type: OutType, bg = "#ffffff") {
  if (type !== "image/jpeg") return c;
  const { c: out, ctx } = makeCanvas(c.width, c.height);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(c, 0, 0);
  return out;
}

export function canvasToBlob(c: HTMLCanvasElement, type: OutType, quality?: number) {
  return new Promise<Blob>((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(new Error("Export failed"))), type, quality)
  );
}

export function exportCanvas(c: HTMLCanvasElement, type: OutType, quality = 0.92, bg = "#ffffff") {
  return canvasToBlob(flatten(c, type, bg), type, quality);
}

async function decode(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
  return { img, url };
}

export async function loadImageFile(file: File): Promise<Loaded> {
  let blob: Blob = file;
  if (/image\/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name)) {
    const heic2any = (await import("heic2any")).default;
    const res = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.95 });
    blob = Array.isArray(res) ? res[0] : res;
  }
  let { img, url } = await decode(blob);
  let downscaled = false;
  const area = img.naturalWidth * img.naturalHeight;
  if (area > MAX_AREA) {
    const s = Math.sqrt(MAX_AREA / area);
    const c = resample(img, img.naturalWidth * s, img.naturalHeight * s);
    const small = await canvasToBlob(c, file.type === "image/png" ? "image/png" : "image/jpeg", 0.95);
    URL.revokeObjectURL(url);
    ({ img, url } = await decode(small));
    downscaled = true;
  }
  return { img, url, file, width: img.naturalWidth, height: img.naturalHeight, downscaled };
}

/** Finds the best quality that fits under the target. Shrinks dimensions only if needed. */
export async function compressToTarget(
  img: HTMLImageElement,
  target: number,
  type: "image/jpeg" | "image/webp"
) {
  let w = img.naturalWidth;
  let h = img.naturalHeight;
  let smallest: { blob: Blob; width: number; height: number } | null = null;

  for (let pass = 0; pass < 12; pass++) {
    const c = flatten(resample(img, w, h), type);
    const high = await canvasToBlob(c, type, 0.92);
    if (high.size <= target) return { blob: high, width: c.width, height: c.height };

    const low = await canvasToBlob(c, type, 0.3);
    if (low.size <= target) {
      let lo = 0.3;
      let hi = 0.92;
      let best = low;
      for (let i = 0; i < 7; i++) {
        const q = (lo + hi) / 2;
        const b = await canvasToBlob(c, type, q);
        if (b.size <= target) {
          best = b;
          lo = q;
        } else hi = q;
      }
      return { blob: best, width: c.width, height: c.height };
    }

    if (!smallest || low.size < smallest.blob.size) smallest = { blob: low, width: c.width, height: c.height };
    if (c.width <= 32 || c.height <= 32) break;
    const scale = Math.max(0.3, Math.min(0.9, Math.sqrt(target / low.size)));
    w = c.width * scale;
    h = c.height * scale;
  }
  return smallest!;
}

const support: Partial<Record<OutType, boolean>> = {};
export function supportsType(t: OutType) {
  if (support[t] !== undefined) return support[t]!;
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  return (support[t] = c.toDataURL(t).startsWith(`data:${t}`));
}

export function outTypeFor(mime: string): OutType {
  if (mime === "image/png") return "image/png";
  if (mime === "image/webp" && supportsType("image/webp")) return "image/webp";
  return "image/jpeg";
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

const ext: Record<OutType, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export function outName(original: string, suffix: string, type: OutType) {
  const base = original.replace(/\.[^.]+$/, "") || "image";
  return `${base}-${suffix}.${ext[type]}`;
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
