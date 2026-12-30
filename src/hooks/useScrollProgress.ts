"use client";

import { useEffect, useRef } from "react";
import { getScrollProgress } from "@/lib/frame-utils";

type Options = {
  enabled?: boolean;
  onProgress: (progress: number) => void;
};

export function useScrollProgress(
  wrapperRef: React.RefObject<HTMLElement | null>,
  { enabled = true, onProgress }: Options,
): void {
  const callbackRef = useRef(onProgress);

  useEffect(() => {
    callbackRef.current = onProgress;
  }, [onProgress]);

  useEffect(() => {
    if (!enabled) return;

    let frame = 0;
    let ticking = false;

    const update = () => {
      ticking = false;
      const wrapper = wrapperRef.current;
      if (!wrapper) return;
      callbackRef.current(getScrollProgress(wrapper));
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [enabled, wrapperRef]);
}
