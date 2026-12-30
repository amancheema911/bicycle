"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { siteConfig } from "@/config/site-config";
import { loadImages } from "@/hooks/useImagePreloader";

type PreloaderProps = {
  onReveal: () => void;
  onReady: () => void;
};

const LOGO_FLIGHT_S = 0.95;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function pinLogo(logo: HTMLElement) {
  const from = logo.getBoundingClientRect();
  gsap.set(logo, {
    position: "fixed",
    left: from.left,
    top: from.top,
    width: from.width,
    height: from.height,
    margin: 0,
    zIndex: 85,
    maxWidth: "none",
  });
  return from;
}

function flyLogoToNavbar(logo: HTMLElement) {
  const target = document.querySelector<HTMLElement>(".navbar__logo");
  if (!target) return Promise.resolve();

  const to = target.getBoundingClientRect();

  return new Promise<void>((resolve) => {
    gsap.to(logo, {
      left: to.left,
      top: to.top,
      width: to.width,
      height: to.height,
      duration: LOGO_FLIGHT_S,
      ease: "power3.inOut",
      onComplete: resolve,
    });
  });
}

export function Preloader({ onReveal, onReady }: PreloaderProps) {
  const logoRef = useRef<HTMLDivElement>(null);
  const finishedRef = useRef(false);
  const onRevealRef = useRef(onReveal);
  const onReadyRef = useRef(onReady);
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    onRevealRef.current = onReveal;
    onReadyRef.current = onReady;
  }, [onReveal, onReady]);

  useEffect(() => {
    let cancelled = false;
    let timeout = 0;
    let hold = 0;
    const logoNode = logoRef;

    const finish = () => {
      if (cancelled || finishedRef.current) return;
      finishedRef.current = true;
      setProgress(100);

      hold = window.setTimeout(() => {
        if (cancelled) return;

        const logo = logoRef.current;
        const reduceMotion = prefersReducedMotion();

        if (logo && !reduceMotion) {
          pinLogo(logo);
        }

        setExiting(true);
        onRevealRef.current();

        const complete = () => {
          if (cancelled) return;
          setHidden(true);
          onReadyRef.current();
        };

        if (!logo || reduceMotion) {
          hold = window.setTimeout(complete, reduceMotion ? 40 : 700);
          return;
        }

        void flyLogoToNavbar(logo).then(() => {
          hold = window.setTimeout(complete, 60);
        });
      }, 280);
    };

    const run = async () => {
      timeout = window.setTimeout(() => {
        setFailed(false);
        finish();
      }, siteConfig.preload.timeoutMs);

      const cinematicFrames = Array.from({ length: 24 }, (_, index) => {
        const n = String(index + 8).padStart(3, "0");
        return `/assets/frames/vixen-frames/frame-${n}.jpg`;
      });

      const results = await loadImages(
        cinematicFrames,
        siteConfig.preload.concurrency,
        (loaded, total) => {
          if (cancelled) return;
          setProgress(Math.round((loaded / total) * 100));
        },
      );

      if (cancelled) return;
      window.clearTimeout(timeout);
      if (results.every((image) => image === null)) setFailed(true);
      finish();

      const explodedFrames = Array.from({ length: 12 }, (_, index) => {
        const n = String(index + 1).padStart(4, "0");
        return `/assets/frames/exploded/frame_${n}.webp`;
      });
      void loadImages(explodedFrames, siteConfig.preload.concurrency);
    };

    void run();

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      window.clearTimeout(hold);
      if (logoNode.current) gsap.killTweensOf(logoNode.current);
    };
  }, []);

  if (hidden) return null;

  const label = String(progress).padStart(3, "0");

  return (
    <div
      className={`preloader ${exiting ? "is-exiting" : ""}`}
      role="status"
      aria-live="polite"
      aria-label={`Loading VIXEN ${label} percent`}
    >
      <div className="preloader__backdrop" />
      <div ref={logoRef} className="preloader__logo-wrap">
        <Image
          src="/assets/images/Vixen.png"
          alt="VIXEN"
          width={390}
          height={76}
          className="preloader__logo"
          preload
        />
      </div>
      <div className="preloader__meta">
        <div className={`preloader__line ${progress >= 100 ? "is-complete" : ""}`}>
          <span style={{ transform: `scaleX(${Math.max(progress, 4) / 100})` }} />
        </div>
        <p className="technical-label preloader__count">{label}</p>
        {failed ? (
          <p className="preloader__fallback">
            Some frames could not be loaded. The experience will continue with
            available imagery.
          </p>
        ) : null}
      </div>
    </div>
  );
}
