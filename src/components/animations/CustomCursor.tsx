"use client";

import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site-config";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type CursorMode = "default" | "hover";

export function CustomCursor() {
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const modeRef = useRef<CursorMode>("default");
  const labelTextRef = useRef("");

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const update = () =>
      setEnabled(
        fine.matches &&
          !reduced &&
          window.innerWidth >= siteConfig.breakpoint,
      );
    update();
    fine.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      fine.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, [reduced]);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove("has-custom-cursor");
      return;
    }

    document.documentElement.classList.add("has-custom-cursor");

    const root = rootRef.current;
    if (!root) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let x = mouseX;
    let y = mouseY;
    let frame = 0;
    let clickTimer = 0;

    const onMove = (event: MouseEvent) => {
      mouseX = event.clientX;
      mouseY = event.clientY;

      const target = (event.target as HTMLElement | null)?.closest?.(
        "[data-cursor], a, button",
      ) as HTMLElement | null;

      if (target) {
        modeRef.current = "hover";
        labelTextRef.current =
          target.getAttribute("data-cursor") ||
          (target.tagName === "BUTTON" ? "VIEW" : "EXPLORE");
      } else {
        modeRef.current = "default";
        labelTextRef.current = "";
      }
    };

    const onDown = () => {
      root.classList.add("is-down");
      window.clearTimeout(clickTimer);
      clickTimer = window.setTimeout(() => {
        root.classList.remove("is-down");
      }, siteConfig.cursor.clickMs);
    };

    const tick = () => {
      x += (mouseX - x) * siteConfig.cursor.lerp;
      y += (mouseY - y) * siteConfig.cursor.lerp;
      root.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      root.dataset.mode = modeRef.current;
      if (labelRef.current) {
        labelRef.current.textContent = labelTextRef.current;
      }
      frame = window.requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    frame = window.requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.cancelAnimationFrame(frame);
      window.clearTimeout(clickTimer);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={rootRef} className="custom-cursor" aria-hidden="true">
      <span className="custom-cursor__dot" />
      <span className="custom-cursor__ring" />
      <span className="custom-cursor__bar" />
      <span ref={labelRef} className="custom-cursor__label" />
    </div>
  );
}
