import {
  getFrameSrc,
  siteConfig,
  type ChapterRange,
  type FrameSequenceConfig,
} from "@/config/site-config";

export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(current: number, target: number, factor: number): number {
  return current + (target - current) * factor;
}

export function getScrollProgress(wrapper: HTMLElement): number {
  const rect = wrapper.getBoundingClientRect();
  const distance = wrapper.offsetHeight - window.innerHeight;
  if (distance <= 0) return 0;
  return clamp(-rect.top / distance, 0, 1);
}

export function progressToFrame(progress: number, frameCount: number): number {
  if (frameCount <= 1) return 0;
  return Math.round(clamp(progress) * (frameCount - 1));
}

export function isChapterActive(progress: number, chapter: ChapterRange): boolean {
  return progress >= chapter.start && progress <= chapter.end;
}

export function chapterOpacity(progress: number, chapter: ChapterRange): number {
  if (progress < chapter.start || progress > chapter.end) return 0;
  const fade = Math.min(0.04, (chapter.end - chapter.start) / 3);

  // The opening chapter must be fully visible at rest.
  if (chapter.start > 0 && progress < chapter.start + fade) {
    return clamp((progress - chapter.start) / fade);
  }

  // Keep the closing chapter readable through the end of the pin.
  if (chapter.end < 1 && progress > chapter.end - fade) {
    return clamp((chapter.end - progress) / fade);
  }

  return 1;
}

export function isMobileViewport(breakpoint = siteConfig.breakpoint): boolean {
  return window.innerWidth < breakpoint;
}

export function buildFrameList(
  sequence: FrameSequenceConfig,
  mobile: boolean,
): string[] {
  return Array.from({ length: sequence.count }, (_, index) =>
    getFrameSrc(sequence, index, mobile),
  );
}

async function frameExists(src: string): Promise<boolean> {
  try {
    const response = await fetch(src, { method: "HEAD", cache: "force-cache" });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Build the contiguous frame list that actually exists on disk.
 * Leading missing files are skipped so scroll starts on the first real frame.
 */
export async function discoverFrameSources(
  sequence: FrameSequenceConfig,
  mobile: boolean,
): Promise<string[]> {
  const sources: string[] = [];
  const probeLimit = Math.max(sequence.count, 1) + 40;
  let started = false;

  for (let index = 0; index < probeLimit; index += 1) {
    const src = getFrameSrc(
      { ...sequence, count: probeLimit },
      index,
      mobile,
    );
    const exists = await frameExists(src);
    if (exists) {
      started = true;
      sources.push(src);
    } else if (started) {
      break;
    }
  }

  return sources;
}

export function scrollHeightForFrames(
  frameCount: number,
  baseFrames: number,
  baseHeightVh: number,
): string {
  if (frameCount <= 1) return "100vh";
  const scaled = Math.round((frameCount / Math.max(baseFrames, 1)) * baseHeightVh);
  return `${Math.max(220, scaled)}vh`;
}

export function nearestLoadedIndex(
  loaded: boolean[],
  target: number,
): number {
  if (loaded[target]) return target;
  for (let offset = 1; offset < loaded.length; offset += 1) {
    const left = target - offset;
    const right = target + offset;
    if (left >= 0 && loaded[left]) return left;
    if (right < loaded.length && loaded[right]) return right;
  }
  return -1;
}
