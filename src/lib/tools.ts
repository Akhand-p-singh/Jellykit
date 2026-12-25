export type ToolComponent =
  | "resize-kb" | "compress" | "resize" | "crop"
  | "rotate" | "convert" | "filters" | "watermark"
  | "passport" | "form-photo" | "blur" | "round" | "exif" | "color"
  | "bg-remove" | "img-pdf" | "pdf-img" | "batch" | "collage" | "text"
  | "base64" | "favicon" | "qr"
  | "media" | "video-frame" | "recorder";

export type Category =
  | "Size & Compress" | "Photo for Forms" | "Edit" | "Convert" | "Effects"
  | "Video" | "Audio" | "More Tools";

export type Tool = {
  slug: string;
  name: string;
  short: string;
  description: string;
  category: Category;
  icon: string;
  component: ToolComponent;
  preset?: string;
  hidden?: boolean; // shortcut pages: not shown in the main grid
};

export const categories: Category[] = [
  "Size & Compress", "Photo for Forms", "Edit", "Convert", "Effects", "Video", "Audio", "More Tools",
];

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

const media = (
  slug: string, name: string, icon: string, category: "Video" | "Audio", preset: string, short: string, description: string
): Tool => ({ slug, name, short, description, category, icon, component: "media", preset });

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
    slug: "batch-image-processor",
    name: "Batch Resize & Compress",
    short: "Resize, compress or convert many images at once.",
    description: "Resize, compress or convert many images in one go and download them together as a ZIP file.",
    category: "Size & Compress", icon: "📦", component: "batch",
  },
  {
    slug: "passport-photo-maker",
    name: "Passport Photo Maker",
    short: "Crop to passport size and make a print sheet.",
    description: "Crop a photo to passport or stamp size and lay out several copies on a 4 × 6 inch sheet, ready to print.",
    category: "Photo for Forms", icon: "🪪", component: "passport",
  },
  {
    slug: "signature-resizer",
    name: "Signature Resizer",
    short: "Fit a signature to exact pixels and KB.",
    description: "Resize a scanned signature to the exact width, height and KB limit that an online form asks for.",
    category: "Photo for Forms", icon: "✍️", component: "form-photo", preset: "140x60x20",
  },
  {
    slug: "photo-for-forms",
    name: "Photo for Forms",
    short: "Set exact pixels and a KB limit in one step.",
    description: "Make a photo match a form's exact width, height and maximum file size in one step.",
    category: "Photo for Forms", icon: "📋", component: "form-photo", preset: "200x230x50",
  },
  {
    slug: "background-remover",
    name: "Background Remover",
    short: "Cut out the person and change the background.",
    description: "Remove the background from a photo of a person, then keep it transparent or set a white, blue or custom color.",
    category: "Edit", icon: "🪄", component: "bg-remove",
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
    slug: "blur-pixelate-image",
    name: "Blur & Pixelate",
    short: "Hide faces, numbers or private details.",
    description: "Blur or pixelate parts of a photo to hide faces, ID numbers and other private details.",
    category: "Edit", icon: "🫥", component: "blur",
  },
  {
    slug: "collage-maker",
    name: "Collage & Join Images",
    short: "Put images side by side, stacked or in a grid.",
    description: "Join several images into one picture: side by side, stacked, or in a grid.",
    category: "Edit", icon: "🧩", component: "collage",
  },
  {
    slug: "rounded-corners",
    name: "Rounded Corners",
    short: "Round the corners or make a circle image.",
    description: "Round the corners of an image, all the way up to a circle, and download it as a transparent PNG.",
    category: "Edit", icon: "⬜", component: "round",
  },
  {
    slug: "remove-exif-data",
    name: "Remove Photo Data (EXIF)",
    short: "Strip location and camera details from a photo.",
    description: "Remove hidden details such as GPS location, date and phone model from a photo before you share it.",
    category: "Edit", icon: "🧹", component: "exif",
  },
  {
    slug: "image-converter",
    name: "Image Converter",
    short: "Convert between JPG, PNG, WebP and HEIC.",
    description: "Convert images between JPG, PNG and WebP. Opens iPhone HEIC photos too.",
    category: "Convert", icon: "🔁", component: "convert",
  },
  {
    slug: "images-to-pdf",
    name: "Images to PDF",
    short: "Combine photos into one PDF file.",
    description: "Combine several photos into a single PDF, one image per page, in the order you choose.",
    category: "Convert", icon: "📄", component: "img-pdf",
  },
  {
    slug: "pdf-to-images",
    name: "PDF to Images",
    short: "Turn each PDF page into a JPG.",
    description: "Convert every page of a PDF into a JPG image and download them one by one or as a ZIP.",
    category: "Convert", icon: "🖼️", component: "pdf-img",
  },
  {
    slug: "image-filters",
    name: "Image Filters",
    short: "Brightness, contrast, B&W, vintage and more.",
    description: "Adjust brightness, contrast and saturation, or apply one-click filters like B&W, Vintage and Vivid.",
    category: "Effects", icon: "🎨", component: "filters",
  },
  {
    slug: "add-text-to-image",
    name: "Add Text & Meme Maker",
    short: "Write text on the top and bottom of a photo.",
    description: "Add bold text to the top and bottom of an image, in classic meme style or your own color.",
    category: "Effects", icon: "🔤", component: "text",
  },
  {
    slug: "add-watermark",
    name: "Add Watermark",
    short: "Put text on your photo or tile it across.",
    description: "Add a text watermark to protect your photos. Choose position, size, color and opacity, or tile it across the image.",
    category: "Effects", icon: "💧", component: "watermark",
  },
  {
    slug: "color-picker",
    name: "Color Picker",
    short: "Click an image to get the color code.",
    description: "Pick any color from an image and copy its HEX or RGB code.",
    category: "Effects", icon: "🖌️", component: "color",
  },

  media("video-compressor", "Video Compressor", "🎬", "Video", "video-compress",
    "Make a video smaller for WhatsApp or email.",
    "Shrink a video's file size by lowering quality or resolution, so it's easier to send and share."),
  media("video-trimmer", "Video Trimmer", "✂️", "Video", "video-trim",
    "Cut out the part of a video you want.",
    "Keep only the part of a video between a start and end time. Fast, because the video isn't re-encoded."),
  media("video-to-mp3", "Video to MP3", "🎵", "Video", "video-to-mp3",
    "Pull the audio out of a video.",
    "Extract the sound from a video and save it as an MP3 file."),
  media("video-converter", "Video Converter", "🔁", "Video", "video-convert",
    "Convert to MP4, WebM, MOV or MKV.",
    "Convert a video to MP4, WebM, MOV or MKV."),
  media("video-to-gif", "Video to GIF", "🎞️", "Video", "video-to-gif",
    "Turn a short clip into a GIF.",
    "Turn up to 20 seconds of a video into an animated GIF."),
  media("mute-video", "Mute Video", "🔇", "Video", "video-mute",
    "Remove the sound from a video.",
    "Remove the audio track from a video without changing the picture quality."),
  media("rotate-crop-resize-video", "Rotate, Crop & Resize Video", "🔄", "Video", "video-edit",
    "Rotate, crop to a shape, or change resolution.",
    "Rotate a video, crop it to square, tall or wide, and change its resolution."),
  {
    slug: "video-to-image",
    name: "Video to Image",
    short: "Save a frame of a video as a photo.",
    description: "Pause a video on any moment and save that frame as a JPG photo.",
    category: "Video", icon: "📸", component: "video-frame",
  },

  media("audio-trimmer", "Audio Trimmer & Ringtone Maker", "✂️", "Audio", "audio-trim",
    "Cut a part of a song to make a ringtone.",
    "Keep only the part of an audio file between a start and end time, saved as MP3. Works with video files too."),
  media("audio-converter", "Audio Converter", "🔁", "Audio", "audio-convert",
    "Convert to MP3, WAV, M4A or OGG.",
    "Convert audio between MP3, WAV, M4A and OGG."),
  media("audio-compressor", "Audio Compressor", "🗜️", "Audio", "audio-compress",
    "Make an audio file smaller.",
    "Reduce the size of an audio file by lowering its bitrate. Saved as MP3."),
  media("join-audio-files", "Join Audio Files", "➕", "Audio", "audio-join",
    "Merge several audio files into one.",
    "Join two or more audio files, one after another, into a single MP3."),
  media("volume-changer", "Volume Changer", "🔊", "Audio", "audio-volume",
    "Make audio louder or quieter.",
    "Raise or lower the volume of an audio file. Saved as MP3."),
  {
    slug: "voice-recorder",
    name: "Voice Recorder",
    short: "Record from your microphone and save it.",
    description: "Record your voice with the microphone, listen back, and download the recording.",
    category: "Audio", icon: "🎙️", component: "recorder",
  },

  {
    slug: "qr-code-generator",
    name: "QR Code Maker",
    short: "Turn a link or text into a QR code.",
    description: "Make a QR code from any link or text, choose its colors, and download it as a PNG.",
    category: "More Tools", icon: "🔳", component: "qr",
  },
  {
    slug: "favicon-generator",
    name: "Favicon Generator",
    short: "Make website icons in every size.",
    description: "Turn an image into a favicon.ico and PNG icons in all the common sizes, packed in one ZIP.",
    category: "More Tools", icon: "⭐", component: "favicon",
  },
  {
    slug: "image-to-base64",
    name: "Image to Base64",
    short: "Get the Base64 code of an image.",
    description: "Convert an image to a Base64 data URL that you can paste into HTML, CSS or code.",
    category: "More Tools", icon: "🔡", component: "base64",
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
  passport: ["Upload a clear front-facing photo.", "Pick the photo size and drag the box around the face.", "Choose a print sheet or a single photo, then download."],
  "form-photo": ["Upload your photo or scanned signature.", "Enter the width, height and KB limit from your form.", "Click Create, then download."],
  blur: ["Upload an image.", "Drag over each area you want to hide.", "Download the result."],
  round: ["Upload an image.", "Move the slider to set how round the corners are.", "Download the PNG."],
  exif: ["Upload a photo.", "Click Remove hidden data.", "Download the clean copy."],
  color: ["Upload an image.", "Click any spot to pick its color.", "Copy the color code."],
  "bg-remove": ["Upload a photo of a person.", "Click Remove background and wait (the first time takes longer).", "Pick a new background color, then download."],
  "img-pdf": ["Add your images.", "Use the arrows to put them in order.", "Click Create PDF."],
  "pdf-img": ["Choose a PDF file.", "Wait while each page is converted.", "Download single pages or all of them as a ZIP."],
  batch: ["Add all your images.", "Choose the format, and a KB limit or size if you need one.", "Click Process to download a ZIP."],
  collage: ["Add two or more images.", "Pick a layout, spacing and background color.", "Download the joined image."],
  text: ["Upload an image.", "Type the top and bottom text and adjust the style.", "Download the result."],
  base64: ["Upload an image.", "Click Copy data URL or Copy Base64 only.", "Paste it where you need it."],
  favicon: ["Upload a square image or logo.", "Click Download icons.", "Unzip and use the files on your website."],
  qr: ["Type or paste a link or text.", "Choose colors if you like.", "Download the QR code."],
  media: ["Choose your file.", "Set the options on the right.", "Click Start, wait for it to finish, then download."],
  "video-frame": ["Choose a video.", "Pause on the moment you want.", "Click Capture this frame, then download."],
  recorder: ["Click Start recording and allow the microphone.", "Click Stop when you're done.", "Listen back, then download."],
};
