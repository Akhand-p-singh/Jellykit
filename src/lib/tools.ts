export type ToolComponent =
  | "resize-kb" | "compress" | "resize" | "crop"
  | "rotate" | "convert" | "filters" | "watermark";

export type Category = "Size & Compress" | "Edit" | "Convert" | "Effects";

export type Tool = {
  slug: string;
  name: string;
  short: string;
  description: string;
  category: Category;
  icon: string;
  component: ToolComponent;
  preset?: string;
  hidden?: boolean; // SEO landing pages: not shown in the main grid
};

export const categories: Category[] = ["Size & Compress", "Edit", "Convert", "Effects"];

const kbPage = (kb: number): Tool => ({
  slug: `resize-image-to-${kb}kb`,
  name: `Resize Image to ${kb}KB`,
  short: `Compress a photo to under ${kb}KB.`,
  description: `Reduce your photo to ${kb}KB or less for exam forms, job portals and government websites. Free, fast, and your photo never leaves your device.`,
  category: "Size & Compress",
  icon: "🎯",
  component: "resize-kb",
  preset: String(kb),
  hidden: true,
});

const convertPage = (from: string, to: string, type: string): Tool => ({
  slug: `${from.toLowerCase()}-to-${to.toLowerCase()}`,
  name: `${from} to ${to}`,
  short: `Convert ${from} images to ${to}.`,
  description: `Convert ${from} images to ${to} online for free. Conversion happens in your browser, so nothing is uploaded.`,
  category: "Convert",
  icon: "🔁",
  component: "convert",
  preset: type,
  hidden: true,
});

export const tools: Tool[] = [
  {
    slug: "resize-image-to-kb",
    name: "Resize Image to KB",
    short: "Shrink a photo to an exact size like 20KB or 50KB.",
    description:
      "Reduce a JPG, PNG or HEIC photo to an exact file size in KB, for exam forms, job portals and government websites. Free, and your photo never leaves your device.",
    category: "Size & Compress", icon: "🎯", component: "resize-kb",
  },
  {
    slug: "image-compressor",
    name: "Image Compressor",
    short: "Make images smaller with a quality slider.",
    description: "Compress JPG, PNG and WebP images online. Pick the quality and see the new file size instantly.",
    category: "Size & Compress", icon: "🗜️", component: "compress",
  },
  {
    slug: "image-resizer",
    name: "Image Resizer",
    short: "Change width and height in pixels or percent.",
    description: "Resize images by pixels or percentage, with presets for passport photos, Instagram, YouTube thumbnails and more.",
    category: "Size & Compress", icon: "📐", component: "resize",
  },
  {
    slug: "crop-image",
    name: "Crop Image",
    short: "Crop freely or to 1:1, 16:9, passport and more.",
    description: "Crop images online with free or fixed aspect ratios, including a circle crop for profile pictures.",
    category: "Edit", icon: "✂️", component: "crop",
  },
  {
    slug: "rotate-flip-image",
    name: "Rotate & Flip Image",
    short: "Rotate 90°, straighten, or mirror an image.",
    description: "Rotate images by 90° steps, straighten by a few degrees, or flip horizontally and vertically.",
    category: "Edit", icon: "🔄", component: "rotate",
  },
  {
    slug: "image-converter",
    name: "Image Converter",
    short: "Convert between JPG, PNG, WebP and HEIC.",
    description: "Convert images between JPG, PNG and WebP. Opens iPhone HEIC photos too.",
    category: "Convert", icon: "🔁", component: "convert",
  },
  {
    slug: "image-filters",
    name: "Image Filters",
    short: "Brightness, contrast, B&W, vintage and more.",
    description: "Adjust brightness, contrast and saturation, or apply one-click filters like B&W, Vintage and Vivid.",
    category: "Effects", icon: "🎨", component: "filters",
  },
  {
    slug: "add-watermark",
    name: "Add Watermark",
    short: "Put text on your photo or tile it across.",
    description: "Add a text watermark to protect your photos. Choose position, size, color and opacity, or tile it across the image.",
    category: "Effects", icon: "💧", component: "watermark",
  },
  ...[20, 50, 100, 200, 500].map(kbPage),
  convertPage("HEIC", "JPG", "image/jpeg"),
  convertPage("PNG", "JPG", "image/jpeg"),
  convertPage("JPG", "PNG", "image/png"),
  convertPage("WebP", "JPG", "image/jpeg"),
  convertPage("JPG", "WebP", "image/webp"),
];

export const getTool = (slug: string) => tools.find((t) => t.slug === slug);

export const howTo: Record<ToolComponent, string[]> = {
  "resize-kb": ["Upload your photo (JPG, PNG, WebP or HEIC).", "Type the size you need in KB, or tap 20, 50 or 100 KB.", "Click Compress, then download."],
  compress: ["Upload an image.", "Move the quality slider and watch the file size change.", "Download the compressed image."],
  resize: ["Upload an image.", "Enter a new width and height, or pick a preset.", "Click Resize, then download."],
  crop: ["Upload an image.", "Drag the box, or pick a ratio like 1:1 or 16:9.", "Click Crop, then download."],
  rotate: ["Upload an image.", "Rotate, straighten or flip it.", "Download the result."],
  convert: ["Upload an image (HEIC works too).", "Choose JPG, PNG or WebP.", "Click Convert, then download."],
  filters: ["Upload an image.", "Pick a preset or adjust the sliders.", "Download the edited image."],
  watermark: ["Upload an image.", "Type your watermark text and choose its style and position.", "Download the watermarked image."],
};
