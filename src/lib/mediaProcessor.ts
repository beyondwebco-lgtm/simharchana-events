/**
 * Client-side media validation, automatic WebP optimisation, and PDF-to-WebP
 * page conversion for the Simharchana Events admin portal.
 *
 * Defaults (easy to adjust below):
 * - Max long edge: 2000 px
 * - WebP quality: 0.82 (82%)
 * - Max image file size before processing: 15 MB
 * - Max PDF file size: 25 MB
 * - Max PDF pages per upload: 20 pages
 * - PDF render scale target: max 2000 px long edge
 */

export const MEDIA_CONFIG = {
  maxLongEdgePx: 2000,
  webpQuality: 0.82,
  maxImageSizeBytes: 15 * 1024 * 1024,
  maxPdfSizeBytes: 25 * 1024 * 1024,
  maxPdfPages: 20,
} as const;

export type DetectedMediaKind = "jpeg" | "png" | "webp" | "pdf" | "unknown";

export interface ProcessedMediaItem {
  id: string;
  blob: Blob;
  previewUrl: string;
  filename: string;
  mimeType: string;
  width: number;
  height: number;
  sizeBytes: number;
  originalName: string;
  sourcePage?: number;
  convertedToWebp: boolean;
  fallbackNotice?: string;
}

/**
 * Verifies file content using magic bytes instead of trusting file extension
 * or browser MIME type alone.
 */
export async function detectFileKind(file: File): Promise<DetectedMediaKind> {
  const buffer = await file.slice(0, 12).arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // JPEG: FF D8 FF
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }

  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }

  // PDF: %PDF
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46
  ) {
    return "pdf";
  }

  return "unknown";
}

function replaceExtension(name: string, ext: string): string {
  const base = name.replace(/\.[^/.]+$/, "");
  return `${base}.${ext}`;
}

function computeTargetSize(
  srcWidth: number,
  srcHeight: number,
  maxEdge: number
): { width: number; height: number } {
  if (srcWidth <= maxEdge && srcHeight <= maxEdge) {
    return { width: srcWidth, height: srcHeight };
  }
  const scale = maxEdge / Math.max(srcWidth, srcHeight);
  return {
    width: Math.max(1, Math.round(srcWidth * scale)),
    height: Math.max(1, Math.round(srcHeight * scale)),
  };
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

async function decodeImageWithOrientation(
  file: File
): Promise<{ width: number; height: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; close?: () => void }> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: "from-image",
      });
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        close: () => bitmap.close(),
      };
    } catch {
      // Fall back to HTMLImageElement below.
    }
  }

  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Unable to decode image "${file.name}".`));
      el.src = url;
    });
    return {
      width: img.naturalWidth,
      height: img.naturalHeight,
      draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      close: () => URL.revokeObjectURL(url),
    };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

/**
 * Validates, fixes orientation, resizes to maxLongEdgePx, preserves transparency,
 * and converts a JPG/PNG/WebP image file into optimised WebP.
 */
export async function processImageFile(file: File): Promise<ProcessedMediaItem> {
  const kind = await detectFileKind(file);
  if (kind !== "jpeg" && kind !== "png" && kind !== "webp") {
    throw new Error(
      `"${file.name}" is not a valid JPG, PNG, or WebP image (file signature did not match).`
    );
  }

  if (file.size > MEDIA_CONFIG.maxImageSizeBytes) {
    throw new Error(
      `"${file.name}" exceeds the ${MEDIA_CONFIG.maxImageSizeBytes / (1024 * 1024)} MB image limit.`
    );
  }

  const decoded = await decodeImageWithOrientation(file);
  try {
    const { width, height } = computeTargetSize(
      decoded.width,
      decoded.height,
      MEDIA_CONFIG.maxLongEdgePx
    );

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Your browser could not create a canvas to optimise this image.");
    }

    // Clear canvas with transparent background so PNG/WebP transparency is preserved.
    ctx.clearRect(0, 0, width, height);
    decoded.draw(ctx, width, height);

    let blob = await canvasToBlob(canvas, "image/webp", MEDIA_CONFIG.webpQuality);
    let convertedToWebp = true;
    let fallbackNotice: string | undefined;
    let mimeType = "image/webp";
    let filename = replaceExtension(file.name, "webp");

    if (!blob || blob.type !== "image/webp") {
      // Browser lacks WebP encoder; fall back explicitly to PNG/JPEG.
      convertedToWebp = false;
      mimeType = kind === "png" ? "image/png" : "image/jpeg";
      filename = replaceExtension(file.name, kind === "png" ? "png" : "jpg");
      fallbackNotice =
        "This browser could not encode WebP; uploaded in original compatible format instead.";
      blob =
        (await canvasToBlob(canvas, mimeType, MEDIA_CONFIG.webpQuality)) ?? file;
    }

    return {
      id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      blob,
      previewUrl: URL.createObjectURL(blob),
      filename,
      mimeType: blob.type || mimeType,
      width,
      height,
      sizeBytes: blob.size,
      originalName: file.name,
      convertedToWebp,
      fallbackNotice,
    };
  } finally {
    decoded.close?.();
  }
}

/**
 * Reads PDF page count first so the admin can review before converting.
 */
export async function inspectPdfFile(file: File): Promise<{ pageCount: number }> {
  const kind = await detectFileKind(file);
  if (kind !== "pdf") {
    throw new Error(`"${file.name}" is not a valid PDF document.`);
  }
  if (file.size > MEDIA_CONFIG.maxPdfSizeBytes) {
    throw new Error(
      `"${file.name}" exceeds the ${MEDIA_CONFIG.maxPdfSizeBytes / (1024 * 1024)} MB PDF limit.`
    );
  }

  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
  try {
    const doc = await loadingTask.promise;
    const pageCount = doc.numPages;
    await loadingTask.destroy();
    return { pageCount };
  } catch (err) {
    await loadingTask.destroy().catch(() => {});
    const msg = err instanceof Error ? err.message : "";
    if (msg.toLowerCase().includes("password")) {
      throw new Error(
        `"${file.name}" is password-protected or encrypted. Please remove the password and try again.`
      );
    }
    throw new Error(
      `"${file.name}" could not be read. It may be corrupted or unsupported.`
    );
  }
}

/**
 * Converts each page of a PDF (up to MEDIA_CONFIG.maxPdfPages) into a separate
 * optimised WebP image in original page order. Original PDF is NOT stored.
 */
export async function convertPdfToWebpPages(
  file: File,
  onProgress?: (currentPage: number, totalPages: number) => void
): Promise<ProcessedMediaItem[]> {
  const kind = await detectFileKind(file);
  if (kind !== "pdf") {
    throw new Error(`"${file.name}" is not a valid PDF document.`);
  }
  if (file.size > MEDIA_CONFIG.maxPdfSizeBytes) {
    throw new Error(
      `"${file.name}" exceeds the ${MEDIA_CONFIG.maxPdfSizeBytes / (1024 * 1024)} MB PDF limit.`
    );
  }

  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
  let doc;
  try {
    doc = await loadingTask.promise;
  } catch (err) {
    await loadingTask.destroy().catch(() => {});
    const msg = err instanceof Error ? err.message : "";
    if (msg.toLowerCase().includes("password")) {
      throw new Error(
        `"${file.name}" is password-protected or encrypted. Please unlock it first.`
      );
    }
    throw new Error(
      `"${file.name}" could not be processed. Please confirm it is a valid PDF.`
    );
  }

  try {
    if (doc.numPages > MEDIA_CONFIG.maxPdfPages) {
      throw new Error(
        `"${file.name}" has ${doc.numPages} pages, which exceeds the ${MEDIA_CONFIG.maxPdfPages}-page limit per upload.`
      );
    }

    const items: ProcessedMediaItem[] = [];
    const baseName = file.name.replace(/\.[^/.]+$/, "");

    for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
      onProgress?.(pageNum, doc.numPages);
      const page = await doc.getPage(pageNum);
      const baseViewport = page.getViewport({ scale: 1 });
      const scale = Math.min(
        2,
        MEDIA_CONFIG.maxLongEdgePx /
          Math.max(baseViewport.width, baseViewport.height)
      );
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error(`Could not render page ${pageNum} of "${file.name}".`);
      }

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({ canvasContext: ctx, viewport, canvas }).promise;

      const blob = await canvasToBlob(
        canvas,
        "image/webp",
        MEDIA_CONFIG.webpQuality
      );
      if (!blob) {
        throw new Error(
          `Could not convert page ${pageNum} of "${file.name}" to WebP.`
        );
      }

      const convertedToWebp = blob.type === "image/webp";
      const ext = convertedToWebp ? "webp" : "png";

      items.push({
        id: `pdf-${Date.now()}-${pageNum}-${Math.random().toString(36).slice(2, 6)}`,
        blob,
        previewUrl: URL.createObjectURL(blob),
        filename: `${baseName}-page-${pageNum}.${ext}`,
        mimeType: blob.type || "image/webp",
        width: canvas.width,
        height: canvas.height,
        sizeBytes: blob.size,
        originalName: file.name,
        sourcePage: pageNum,
        convertedToWebp,
      });

      page.cleanup();
    }

    return items;
  } finally {
    await loadingTask.destroy().catch(() => {});
  }
}

export async function uploadBlobToConvex(
  uploadUrl: string,
  blob: Blob,
  mimeType: string
): Promise<string> {
  const response = await fetch(uploadUrl, {
    method: "POST",
    headers: { "Content-Type": mimeType },
    body: blob,
  });

  if (!response.ok) {
    throw new Error(`Upload failed (HTTP ${response.status}). Please try again.`);
  }

  const data = (await response.json()) as { storageId?: string };
  if (!data.storageId) {
    throw new Error("Convex did not return a storage ID for the uploaded file.");
  }
  return data.storageId;
}

export function revokePreviewUrls(items: ProcessedMediaItem[]): void {
  for (const item of items) {
    URL.revokeObjectURL(item.previewUrl);
  }
}
