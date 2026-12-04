import type { UnderlayTransform } from '../types/apartment';

export interface UnderlaySource {
  kind: 'url' | 'blob';
  url?: string;
  blob?: Blob;
  name: string;
  page: number;
}

export interface StoredUnderlay {
  source: UnderlaySource;
  xf: UnderlayTransform | null;
  opacity: number;
  onTop: boolean;
}

let pdfjsPromise: Promise<typeof import('pdfjs-dist')> | null = null;

export async function getPdfJs(): Promise<typeof import('pdfjs-dist')> {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      const lib = await import('pdfjs-dist');
      const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
      lib.GlobalWorkerOptions.workerSrc = workerUrl;
      return lib;
    })();
  }
  return pdfjsPromise;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open('almogim-walkthrough', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('underlays');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function idbOp<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('underlays', mode);
    const req = fn(tx.objectStore('underlays'));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
  });
}

export const idbGet = (k: string): Promise<StoredUnderlay | undefined> =>
  idbOp<StoredUnderlay | undefined>('readonly', (s) => s.get(k)).catch(() => undefined);

export const idbPut = (k: string, v: StoredUnderlay): Promise<IDBValidKey | void> =>
  idbOp('readwrite', (s) => s.put(v, k)).catch((e) => {
    console.warn('[underlay] save failed', e);
  });

export const idbDel = (k: string): Promise<void> =>
  idbOp('readwrite', (s) => s.delete(k)).catch(() => undefined);

export const sourceKey = (s: UnderlaySource): string =>
  (s.kind === 'url' ? (s.url ?? '') : `${s.name}:${s.blob?.size ?? 0}`) + `#${s.page}`;

/** Tint all ink to crimson and turn paper white transparent so the plan reads over the 3D model. */
export function inkifyCanvas(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    d[i + 3] = Math.min(255, (255 - lum) * 1.8) * (d[i + 3] / 255);
    d[i] = 200;
    d[i + 1] = 16;
    d[i + 2] = 64;
  }
  ctx.putImageData(img, 0, 0);
}

export async function rasterizeUnderlay(
  source: UnderlaySource,
  maxTextureSize: number,
): Promise<{ canvas: HTMLCanvasElement; pageCount: number }> {
  let blob = source.blob;
  if (source.kind === 'url') {
    const url = source.url ?? '';
    const res = await fetch(url);
    if (!res.ok) {
      if (res.status === 404) {
        throw new Error('Sales sheet not bundled in public demo — choose a local PDF or image to align.');
      }
      throw new Error(`${url} (HTTP ${res.status})`);
    }
    const contentType = res.headers.get('content-type') ?? '';
    if (contentType.includes('text/html')) {
      throw new Error('Sales sheet not bundled in public demo — choose a local PDF or image to align.');
    }
    blob = await res.blob();
  }
  if (!blob) throw new Error('No blueprint data available.');

  const maxPx = Math.min(4096, maxTextureSize);
  const canvas = document.createElement('canvas');
  const isPdf = blob.type === 'application/pdf' || /\.pdf$/i.test(source.name || '');
  let pageCount = 1;

  if (isPdf) {
    const pdfjs = await getPdfJs();
    const doc = await pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;
    pageCount = doc.numPages;
    const page = await doc.getPage(Math.min(Math.max(1, source.page || 1), pageCount));
    const vp1 = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: maxPx / Math.max(vp1.width, vp1.height) });
    canvas.width = Math.floor(vp.width);
    canvas.height = Math.floor(vp.height);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (ctx) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
    }
    await doc.destroy();
  } else {
    const bmp = await createImageBitmap(blob);
    const s = Math.min(1, maxPx / Math.max(bmp.width, bmp.height));
    canvas.width = Math.round(bmp.width * s);
    canvas.height = Math.round(bmp.height * s);
    canvas.getContext('2d', { willReadFrequently: true })?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
  }

  inkifyCanvas(canvas);
  return { canvas, pageCount };
}
