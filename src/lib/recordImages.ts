// Photos of her medical papers (tests, scans, reports, prescriptions), kept on this device only.
// Web: IndexedDB, one entry per page, resized so a phone photo stays small. Records keep just the ids.
import { Platform } from 'react-native';

const DB = 'girlycare-records';
const STORE = 'images';
const MAX_SIDE = 1600;

function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((res, rej) => {
    const q = run(db.transaction(STORE, mode).objectStore(STORE));
    q.onsuccess = () => res(q.result);
    q.onerror = () => rej(q.error);
  });
}

export const canStoreImages = Platform.OS === 'web' && typeof indexedDB !== 'undefined';

/** a picked photo: a file on the web, a file uri on phones (recordImages.native.ts) */
export type PickedImage = Blob | string;

/** shrink a picked photo to at most 1600 px on its long side, as JPEG */
async function shrink(file: Blob): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' } as ImageBitmapOptions);
    const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close?.();
    const out = await new Promise<Blob | null>(r => c.toBlob(r, 'image/jpeg', 0.85));
    return out ?? file;
  } catch {
    return file; // a format the browser can't draw: keep it as it is
  }
}

/** save picked files; returns their ids in order */
export async function saveImages(files: PickedImage[]): Promise<string[]> {
  const ids: string[] = [];
  for (const f of files) {
    if (typeof f === 'string') continue;
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    // shrink first: an IndexedDB transaction closes as soon as the code waits on something else
    const blob = await shrink(f);
    const ok = await tx('readwrite', s => s.put(blob, id)).then(() => true, () => false);
    if (ok) ids.push(id);
  }
  return ids;
}

export async function imageUrl(id: string): Promise<string | null> {
  const b = await tx<Blob | undefined>('readonly', s => s.get(id)).catch(() => undefined);
  return b ? URL.createObjectURL(b) : null;
}

/** lets go of a url made by imageUrl */
export function releaseUrl(url: string): void {
  URL.revokeObjectURL(url);
}

export async function deleteImages(ids: string[]): Promise<void> {
  for (const id of ids) await tx('readwrite', s => s.delete(id)).catch(() => null);
}

export async function clearImages(): Promise<void> {
  if (!canStoreImages) return;
  await tx('readwrite', s => s.clear()).catch(() => null);
}

/** open the phone's camera or photo picker (web); resolves with the chosen files, or [] */
export function pickImages(camera: boolean): Promise<PickedImage[]> {
  return new Promise(res => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    if (camera) input.setAttribute('capture', 'environment');
    else input.multiple = true;
    input.style.display = 'none';
    input.onchange = () => { res(Array.from(input.files ?? [])); input.remove(); };
    input.addEventListener('cancel', () => { res([]); input.remove(); });
    document.body.appendChild(input);
    input.click();
  });
}
