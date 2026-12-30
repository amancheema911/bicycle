/**
 * Shared image-processing constants used by the site and the prepare-frames script.
 * Frame conversion itself runs in Node via Sharp and never mutates source sequences.
 */
export const FRAME_OUTPUT = {
  desktopWidth: 1600,
  mobileWidth: 960,
  desktopQuality: 78,
  mobileQuality: 72,
  heroDesktopDir: "public/assets/frames/hero",
  heroMobileDir: "public/assets/frames/hero-mobile",
  dismantleDesktopDir: "public/assets/frames/dismantle",
  dismantleMobileDir: "public/assets/frames/dismantle-mobile",
} as const;

export function frameFileName(index: number, pad = 4): string {
  return `frame_${String(index + 1).padStart(pad, "0")}.webp`;
}
