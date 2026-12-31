/**
 * Browser-only IndexedDB image storage for the Simharchana Events admin prototype.
 *
 * Future integration note:
 * Replace saveImageFile / getImageObjectUrl / deleteStoredImage with uploads to
 * permanent object storage (Convex File Storage, Cloudflare R2, or S3) so images
 * are backed up and served reliably to all visitors across devices.
 */

const DB_NAME = "simharchana-events-prototype-media";
const STORE_NAME = "images";
const DB_VERSION = 1;

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB per image
export const IDB_PREFIX = "idb:";

interface StoredImageRecord {
  id: string;
  blob: Blob;
  name: string;
  type: string;
  size: number;
  createdAt: string;
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof indexedDB !== "undefined";
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isBrowser()) {
      reject(new Error("Browser image storage is not available."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(
        request.error ?? new Error("Could not open browser image storage.")
      );
  });
}

export function isIndexedDbImage(src?: string): boolean {
  return Boolean(src && src.startsWith(IDB_PREFIX));
}

export function getIndexedDbImageId(src: string): string {
  return src.slice(IDB_PREFIX.length);
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `"${file.name}" is not a supported format. Please upload JPG, PNG, or WebP images.`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 5 MB prototype upload limit.`;
  }
  return null;
}

export async function saveImageFile(file: File): Promise<string> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const db = await openDatabase();
  const id = `img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const record: StoredImageRecord = {
    id,
    blob: file,
    name: file.name,
    type: file.type,
    size: file.size,
    createdAt: new Date().toISOString(),
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const request = store.put(record);

    request.onsuccess = () => resolve(`${IDB_PREFIX}${id}`);
    request.onerror = () => {
      const err = request.error;
      if (err && err.name === "QuotaExceededError") {
        reject(
          new Error(
            "Browser storage quota exceeded. Please remove unused photos or use smaller images."
          )
        );
        return;
      }
      reject(
        err ?? new Error(`Could not save "${file.name}" to browser storage.`)
      );
    };

    tx.oncomplete = () => db.close();
  });
}

export async function getImageBlob(src: string): Promise<Blob | null> {
  if (!isIndexedDbImage(src) || !isBrowser()) return null;
  const id = getIndexedDbImageId(src);
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.get(id);

    request.onsuccess = () => {
      const record = request.result as StoredImageRecord | undefined;
      resolve(record?.blob ?? null);
    };
    request.onerror = () =>
      reject(request.error ?? new Error("Failed to read stored image."));

    tx.oncomplete = () => db.close();
  });
}

export async function deleteStoredImage(src: string): Promise<void> {
  if (!isIndexedDbImage(src) || !isBrowser()) return;
  const id = getIndexedDbImageId(src);
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () =>
      reject(request.error ?? new Error("Failed to delete stored image."));

    tx.oncomplete = () => db.close();
  });
}

export async function clearAllStoredImages(): Promise<void> {
  if (!isBrowser()) return;
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const request = store.clear();

    request.onsuccess = () => resolve();
    request.onerror = () =>
      reject(request.error ?? new Error("Failed to clear stored images."));

    tx.oncomplete = () => db.close();
  });
}

export async function getStoredImageStats(): Promise<{
  count: number;
  totalBytes: number;
}> {
  if (!isBrowser()) return { count: 0, totalBytes: 0 };
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      const records = (request.result as StoredImageRecord[]) ?? [];
      const totalBytes = records.reduce((sum, r) => sum + (r.size || 0), 0);
      resolve({ count: records.length, totalBytes });
    };
    request.onerror = () =>
      reject(request.error ?? new Error("Failed to inspect stored images."));

    tx.oncomplete = () => db.close();
  });
}
