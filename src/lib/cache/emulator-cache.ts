import { decompress } from 'fzstd';

export const CACHE_NAME = 'emulator-state-cache';

export type DownloadPhase = 'downloading' | 'decompressing' | 'done';

export interface DownloadProgress {
  phase: DownloadPhase;
  percent: number;
}

export const fetchAndCacheEmulatorState = async (
  url: string,
  onProgress?: (progress: DownloadProgress) => void,
): Promise<ArrayBuffer> => {
  const cache = await caches.open(CACHE_NAME);
  const cachedResponse = await cache.match(url);

  if (cachedResponse) {
    onProgress?.({ phase: 'done', percent: 100 });
    return cachedResponse.arrayBuffer();
  }

  onProgress?.({ phase: 'downloading', percent: 0 });
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch emulator state: ${response.status} ${response.statusText}`);
  }

  const contentLength = Number(response.headers.get('Content-Length') || 0);
  let compressedBuffer: ArrayBuffer;

  if (contentLength && response.body) {
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let receivedBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      receivedBytes += value.length;
      onProgress?.({ phase: 'downloading', percent: Math.round((receivedBytes / contentLength) * 100) });
    }

    const merged = new Uint8Array(receivedBytes);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.length;
    }
    compressedBuffer = merged.buffer as ArrayBuffer;
  } else {
    compressedBuffer = await response.arrayBuffer();
    onProgress?.({ phase: 'downloading', percent: 100 });
  }
  
  onProgress?.({ phase: 'decompressing', percent: 100 });

  const compressedArray = new Uint8Array(compressedBuffer);
  const decompressedArray = decompress(compressedArray);

  const exactBuffer = decompressedArray.buffer.slice(
    decompressedArray.byteOffset,
    decompressedArray.byteOffset + decompressedArray.byteLength,
  ) as ArrayBuffer;

  await cache.put(
    url,
    new Response(exactBuffer, {
      headers: {
        'Content-Length': exactBuffer.byteLength.toString(),
        'Content-Type': 'application/octet-stream',
      },
    }),
  );

  onProgress?.({ phase: 'done', percent: 100 });
  return exactBuffer;
};