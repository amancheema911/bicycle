"use client";

import { useEffect, useRef } from "react";
import { siteConfig } from "@/config/site-config";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function FilmGrain() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const tile = siteConfig.grain.tileSize;
    canvas.width = tile;
    canvas.height = tile;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const image = ctx.createImageData(tile, tile);
    let timer = 0;

    const paint = () => {
      const data = image.data;
      for (let i = 0; i < data.length; i += 4) {
        const value = 180 + Math.random() * 75;
        data[i] = value;
        data[i + 1] = value;
        data[i + 2] = value;
        data[i + 3] = 255;
      }
      ctx.putImageData(image, 0, 0);
    };

    paint();
    timer = window.setInterval(paint, 1000 / siteConfig.grain.fps);

    return () => window.clearInterval(timer);
  }, [reduced]);

  if (reduced) return null;

  return (
    <canvas
      ref={canvasRef}
      className="film-grain"
      aria-hidden="true"
      style={{ opacity: siteConfig.grain.opacity }}
    />
  );
}
