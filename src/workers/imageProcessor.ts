import {
  initializeImageMagick,
  ImageMagick,
  MagickFormat,
} from "@imagemagick/magick-wasm";

const wasmLocation = "/magick.wasm";
let isInitialized = false;

const getMagickFormat = (format: string): MagickFormat => {
  switch (format.toUpperCase()) {
    case "JPEG":
    case "JPG":
      return MagickFormat.Jpeg;
    case "PNG":
      return MagickFormat.Png;
    case "WEBP":
      return MagickFormat.WebP;
    case "GIF":
      return MagickFormat.Gif;
    case "BMP":
      return MagickFormat.Bmp;
    default:
      return MagickFormat.Png;
  }
};

self.onmessage = async (e: MessageEvent) => {
  const { file, format = "PNG", quality = 80, id } = e.data;

  console.log(
    `[Worker] Starting Job ${id} | Format: ${format} | Quality: ${quality}`
  );

  try {
    if (!isInitialized) {
      const wasmUrl = new URL(wasmLocation, self.location.origin);
      await initializeImageMagick(wasmUrl);
      isInitialized = true;
    }

    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    ImageMagick.read(uint8Array, (image) => {
      // 1. STRIP METADATA (Crucial for size reduction)
      // Removes EXIF, color profiles, etc.
      image.strip();

      // 2. Set settings explicitly
      image.quality = quality;
      const targetFormat = getMagickFormat(format);

      // 3. Force format on the object before writing
      image.format = targetFormat;

      console.log(`[Worker] Converting to ${format}...`);

      image.write(targetFormat, (data) => {
        const safeFormat = format.toLowerCase();
        const blob = new Blob([data], { type: `image/${safeFormat}` });

        console.log(
          `[Worker] Result Size: ${(blob.size / 1024 / 1024).toFixed(2)} MB`
        );

        self.postMessage({ id, success: true, blob });
      });
    });
  } catch (error) {
    console.error("[Worker] Error:", error);
    self.postMessage({ id, success: false, error: (error as Error).message });
  }
};
