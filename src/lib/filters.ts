export type FilterState = {
  brightness: number; contrast: number; saturate: number;
  grayscale: number; sepia: number; hue: number; invert: number;
};

export const DEFAULT_FILTERS: FilterState = {
  brightness: 100, contrast: 100, saturate: 100, grayscale: 0, sepia: 0, hue: 0, invert: 0,
};

export const PRESETS: { name: string; f: Partial<FilterState> }[] = [
  { name: "Original", f: {} },
  { name: "Vivid", f: { saturate: 145, contrast: 110 } },
  { name: "B&W", f: { grayscale: 100, contrast: 115 } },
  { name: "Vintage", f: { sepia: 60, contrast: 90, brightness: 105, saturate: 80 } },
  { name: "Fade", f: { contrast: 80, brightness: 110, saturate: 70 } },
  { name: "Dramatic", f: { contrast: 140, saturate: 120, brightness: 90 } },
  { name: "Cool", f: { hue: 15, saturate: 110, brightness: 102 } },
  { name: "Invert", f: { invert: 100 } },
];

export function cssFilter(f: FilterState) {
  return `brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturate}%) grayscale(${f.grayscale}%) sepia(${f.sepia}%) hue-rotate(${f.hue}deg) invert(${f.invert}%)`;
}

function lin(a: Uint8ClampedArray, m: number, b: number) {
  for (let i = 0; i < a.length; i += 4) {
    a[i] = a[i] * m + b;
    a[i + 1] = a[i + 1] * m + b;
    a[i + 2] = a[i + 2] * m + b;
  }
}

function mat(a: Uint8ClampedArray, m: number[]) {
  for (let i = 0; i < a.length; i += 4) {
    const r = a[i], g = a[i + 1], b = a[i + 2];
    a[i] = m[0] * r + m[1] * g + m[2] * b;
    a[i + 1] = m[3] * r + m[4] * g + m[5] * b;
    a[i + 2] = m[6] * r + m[7] * g + m[8] * b;
  }
}

/** Same math and order as CSS filters, so the download matches the preview. */
export function applyFilters(d: ImageData, f: FilterState) {
  const a = d.data;
  if (f.brightness !== 100) lin(a, f.brightness / 100, 0);
  if (f.contrast !== 100) { const c = f.contrast / 100; lin(a, c, 127.5 * (1 - c)); }
  if (f.saturate !== 100) {
    const s = f.saturate / 100;
    mat(a, [
      0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s,
      0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s,
      0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s,
    ]);
  }
  if (f.grayscale > 0) {
    const s = 1 - f.grayscale / 100;
    mat(a, [
      0.2126 + 0.7874 * s, 0.7152 - 0.7152 * s, 0.0722 - 0.0722 * s,
      0.2126 - 0.2126 * s, 0.7152 + 0.2848 * s, 0.0722 - 0.0722 * s,
      0.2126 - 0.2126 * s, 0.7152 - 0.7152 * s, 0.0722 + 0.9278 * s,
    ]);
  }
  if (f.sepia > 0) {
    const s = 1 - f.sepia / 100;
    mat(a, [
      0.393 + 0.607 * s, 0.769 - 0.769 * s, 0.189 - 0.189 * s,
      0.349 - 0.349 * s, 0.686 + 0.314 * s, 0.168 - 0.168 * s,
      0.272 - 0.272 * s, 0.534 - 0.534 * s, 0.131 + 0.869 * s,
    ]);
  }
  if (f.hue !== 0) {
    const r = (f.hue * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
    mat(a, [
      0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928,
      0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283,
      0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072,
    ]);
  }
  if (f.invert > 0) { const v = f.invert / 100; lin(a, 1 - 2 * v, 255 * v); }
}
