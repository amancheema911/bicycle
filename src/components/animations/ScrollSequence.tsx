"use client";

import { useEffect, useRef } from "react";
import { siteConfig, type FrameSequenceConfig } from "@/config/site-config";
import { loadImage } from "@/hooks/useImagePreloader";
import {
  drawFittedImage,
  fadeCanvas,
  getFitMode,
  resizeCanvas,
} from "@/lib/canvas-utils";
import {
  discoverFrameSources,
  getScrollProgress,
  lerp,
  nearestLoadedIndex,
  progressToFrame,
} from "@/lib/frame-utils";

export type ScrollSequenceProps = {
  sequence: FrameSequenceConfig;
  wrapperRef: React.RefObject<HTMLElement | null>;
  fadeToBackgroundFrom?: number;
  onProgress?: (progress: number, frame: number) => void;
  className?: string;
};

export function ScrollSequence({
  sequence,
  wrapperRef,
  fadeToBackgroundFrom,
  onProgress,
  className = "",
}: ScrollSequenceProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onProgressRef = useRef(onProgress);

  useEffect(() => {
    onProgressRef.current = onProgress;
  }, [onProgress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper || sequence.count <= 0) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let disposed = false;
    let raf = 0;
    let currentFrame = 0;
    let lastDrawn = -1;
    let lastFade = -1;
    let mobile = window.innerWidth < siteConfig.breakpoint;
    let sources: string[] = [];
    let frameCount = sequence.count;
    let images: (HTMLImageElement | null)[] = [];
    let loaded: boolean[] = [];

    const draw = (frameIndex: number, progress: number) => {
      const nearest = nearestLoadedIndex(loaded, frameIndex);
      const stage = canvas.parentElement;
      const cssWidth = stage?.clientWidth || window.innerWidth;
      const cssHeight = stage?.clientHeight || window.innerHeight;
      const { width, height } = resizeCanvas(
        canvas,
        cssWidth,
        cssHeight,
        siteConfig.canvas.dprCap,
      );

      if (nearest < 0 || !images[nearest]) {
        ctx.fillStyle = siteConfig.canvas.background;
        ctx.fillRect(0, 0, width, height);
        return;
      }

      const image = images[nearest]!;
      drawFittedImage(
        ctx,
        image,
        width,
        height,
        getFitMode(cssWidth, cssHeight),
        siteConfig.canvas.background,
      );

      if (typeof fadeToBackgroundFrom === "number") {
        const fade =
          progress <= fadeToBackgroundFrom
            ? 0
            : (progress - fadeToBackgroundFrom) / (1 - fadeToBackgroundFrom);
        fadeCanvas(ctx, width, height, siteConfig.canvas.background, fade);
        lastFade = fade;
      }
    };

    const preload = async () => {
      sources = await discoverFrameSources(sequence, mobile);
      if (disposed) return;
      frameCount = sources.length;
      images = Array.from({ length: frameCount }, () => null);
      loaded = Array.from({ length: frameCount }, () => false);
      lastDrawn = -1;
      const queue = sources.map((src, index) => ({ src, index }));
      const workers = Array.from(
        { length: Math.min(siteConfig.preload.concurrency, queue.length) },
        async () => {
          while (queue.length && !disposed) {
            const item = queue.shift();
            if (!item) return;
            try {
              const image = await loadImage(item.src);
              if (disposed) return;
              images[item.index] = image;
              loaded[item.index] = true;
              if (lastDrawn === -1 || Math.abs(item.index - lastDrawn) <= 1) {
                lastDrawn = -1;
              }
            } catch {
              loaded[item.index] = false;
            }
          }
        },
      );
      await Promise.all(workers);
    };

    const tick = () => {
      if (disposed) return;
      const progress = getScrollProgress(wrapper);
      if (frameCount <= 0) {
        raf = window.requestAnimationFrame(tick);
        return;
      }
      const target = progressToFrame(progress, frameCount);
      currentFrame = lerp(currentFrame, target, siteConfig.canvas.lerp);
      const rounded = Math.round(currentFrame);
      const fade =
        typeof fadeToBackgroundFrom === "number" && progress > fadeToBackgroundFrom
          ? (progress - fadeToBackgroundFrom) / (1 - fadeToBackgroundFrom)
          : 0;

      if (rounded !== lastDrawn || Math.abs(fade - lastFade) > 0.01) {
        draw(rounded, progress);
        lastDrawn = rounded;
      }

      onProgressRef.current?.(progress, rounded);
      raf = window.requestAnimationFrame(tick);
    };

    const onResize = () => {
      const nextMobile = window.innerWidth < siteConfig.breakpoint;
      if (nextMobile !== mobile) {
        mobile = nextMobile;
        lastDrawn = -1;
        void preload();
      } else {
        lastDrawn = -1;
      }
    };

    void preload();
    raf = window.requestAnimationFrame(tick);
    window.addEventListener("resize", onResize);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [fadeToBackgroundFrom, sequence, wrapperRef]);

  if (sequence.count <= 0) {
    return (
      <div className={`scroll-sequence is-empty ${className}`.trim()}>
        <p className="technical-label">SEQUENCE UNAVAILABLE</p>
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className={`scroll-sequence ${className}`.trim()}
      aria-hidden="true"
    />
  );
}
