"use client";

import { useCallback, useRef } from "react";

export type LoadedImage = HTMLImageElement;

async function decodeImage(image: HTMLImageElement): Promise<void> {
  if (typeof image.decode === "function") {
    try {
      await image.decode();
      return;
    } catch {
      // Fall through to load events if decode fails.
    }
  }

  if (image.complete && image.naturalWidth > 0) return;

  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error(`Failed to load ${image.src}`));
  });
}

export async function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.decoding = "async";
  image.src = src;
  await decodeImage(image);
  return image;
}

export async function loadImages(
  sources: string[],
  concurrency: number,
  onProgress?: (loaded: number, total: number) => void,
): Promise<(HTMLImageElement | null)[]> {
  const results: (HTMLImageElement | null)[] = Array.from(
    { length: sources.length },
    () => null,
  );
  let next = 0;
  let loaded = 0;

  async function worker() {
    while (next < sources.length) {
      const index = next;
      next += 1;
      try {
        results[index] = await loadImage(sources[index]);
      } catch {
        results[index] = null;
      }
      loaded += 1;
      onProgress?.(loaded, sources.length);
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, sources.length) },
    () => worker(),
  );
  await Promise.all(workers);
  return results;
}

export function useImagePreloader() {
  const cacheRef = useRef<Map<string, HTMLImageElement>>(new Map());

  const preload = useCallback(async (sources: string[], concurrency = 6) => {
    const missing = sources.filter((src) => !cacheRef.current.has(src));
    const loaded = await loadImages(missing, concurrency);
    loaded.forEach((image, index) => {
      if (image) cacheRef.current.set(missing[index], image);
    });
    return sources.map((src) => cacheRef.current.get(src) ?? null);
  }, []);

  return { preload, cache: cacheRef };
}
