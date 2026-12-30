"use client";

import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const FRAME_COUNT = 44;
const LAST_FRAME = FRAME_COUNT - 1;
const INITIAL_PRELOAD = 12;
const FRAME_DIR = "/assets/frames/exploded";
const FINAL_FRAME_SRC = `${FRAME_DIR}/frame_0050.webp`;
const ARIA_LABEL = "Silver VIXEN V-20 mountain bicycle with blue graphics, shown in a locked side-view exploded sequence";

const DISPLAY = "font-light tracking-[-0.04em]";
const EYEBROW = "text-[10px] tracking-[0.42em] text-[var(--studio)] uppercase md:text-[11px]";

function frameSrc(index: number): string {
  return `${FRAME_DIR}/frame_${String(index + 1).padStart(4, "0")}.webp`;
}

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

function nearestLoadedIndex(loaded: boolean[], target: number): number {
  if (loaded[target]) return target;
  for (let offset = 1; offset < loaded.length; offset += 1) {
    const left = target - offset;
    const right = target + offset;
    if (left >= 0 && loaded[left]) return left;
    if (right < loaded.length && loaded[right]) return right;
  }
  return -1;
}

function dprCap(): number {
  const smallScreen = window.innerWidth < 768;
  return Math.min(window.devicePixelRatio || 1, smallScreen ? 1.5 : 2);
}

function isPortrait(): boolean {
  return window.innerHeight > window.innerWidth;
}

function drawFrame(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number,
  contain: boolean,
): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--black").trim() || "#000";
  ctx.fillRect(0, 0, width, height);

  const imageRatio = image.naturalWidth / image.naturalHeight;
  const canvasRatio = width / height;
  let drawWidth = width;
  let drawHeight = height;

  if (contain) {
    if (imageRatio > canvasRatio) {
      drawWidth = width;
      drawHeight = width / imageRatio;
    } else {
      drawHeight = height;
      drawWidth = height * imageRatio;
    }
  } else if (imageRatio > canvasRatio) {
    drawHeight = height;
    drawWidth = drawHeight * imageRatio;
  } else {
    drawWidth = width;
    drawHeight = drawWidth / imageRatio;
  }

  const dx = (width - drawWidth) / 2;
  const dy = (height - drawHeight) / 2;
  ctx.drawImage(image, dx, dy, drawWidth, drawHeight);
}

function CtaLink() {
  return (
    // TODO: replace href="#" with the WhatsApp link
    <a href="#" className="pointer-events-auto mt-8 inline-flex min-h-12 items-center gap-4 bg-[var(--studio)] px-7 text-[11px] tracking-[0.28em] text-black uppercase transition-transform duration-300 hover:translate-x-1">
      <span>Message for price</span>
      <span aria-hidden="true" className="inline-block h-px w-8 bg-black" />
    </a>
  );
}

function OverlayCopy({
  progress,
  range,
  className,
  children,
}: {
  progress: MotionValue<number>;
  range: [number, number, number, number];
  className: string;
  children: ReactNode;
}) {
  const opacity = useTransform(progress, range, [0, 1, 1, 0]);
  const y = useTransform(progress, range, [28, 0, 0, -18]);

  return (
    <motion.div
      className={`pointer-events-none absolute z-20 ${className}`}
      style={{ opacity, y }}
    >
      {children}
    </motion.div>
  );
}

function StaticHero() {
  return (
    <section
      id="engineering"
      className="relative h-screen overflow-hidden bg-black supports-[height:100svh]:h-[100svh]"
      aria-label={ARIA_LABEL}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={FINAL_FRAME_SRC}
        alt={ARIA_LABEL}
        className="absolute inset-0 h-full w-full max-w-none object-contain object-center md:object-cover"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_42%,rgba(0,0,0,0.55)_100%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-black via-black/70 to-transparent"
        aria-hidden="true"
      />
      <div className="absolute inset-x-0 bottom-[max(2.5rem,env(safe-area-inset-bottom))] z-10 flex flex-col items-center px-6 text-center">
        <p className={`${EYEBROW} mb-4`}>VIXEN V-20</p>
        <h2 className={`${DISPLAY} text-4xl text-white md:text-6xl lg:text-7xl`}>
          VIXEN V-20
        </h2>
        <CtaLink />
      </div>
    </section>
  );
}

export function VixenExplodedScrollStory() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>(
    Array.from({ length: FRAME_COUNT }, () => null),
  );
  const loadedRef = useRef<boolean[]>(
    Array.from({ length: FRAME_COUNT }, () => false),
  );
  const frameIndexRef = useRef(0);
  const drawnIndexRef = useRef(-1);
  const sizeKeyRef = useRef("");
  const rafRef = useRef(0);

  const [loadPercent, setLoadPercent] = useState(0);
  const [firstFrameReady, setFirstFrameReady] = useState(false);
  const [sequenceReady, setSequenceReady] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 128,
    damping: 34,
    mass: 0.28,
    restDelta: 0.0004,
  });

  const scene1Opacity = useTransform(smoothProgress, [0, 0.08, 0.13], [1, 1, 0]);
  const scene1Y = useTransform(smoothProgress, [0, 0.08, 0.13], [0, 0, -18]);
  const scrollHintOpacity = useTransform(smoothProgress, [0, 0.04], [1, 0]);
  const scene4Opacity = useTransform(
    smoothProgress,
    [0.67, 0.72, 1, 1],
    [0, 1, 1, 1],
  );
  const scene4Y = useTransform(smoothProgress, [0.67, 0.72, 1, 1], [28, 0, 0, 0]);
  const progressScale = useTransform(smoothProgress, [0, 1], [0, 1]);

  const drawCurrentFrame = (force = false) => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const cssWidth = stage.clientWidth || window.innerWidth;
    const cssHeight = stage.clientHeight || window.innerHeight;
    const dpr = dprCap();
    const pixelWidth = Math.max(1, Math.round(cssWidth * dpr));
    const pixelHeight = Math.max(1, Math.round(cssHeight * dpr));
    const imageRatio = 16 / 9;
    const canvasRatio = cssWidth / cssHeight;
    const contain = isPortrait() || canvasRatio < imageRatio;
    const sizeKey = `${pixelWidth}x${pixelHeight}x${contain ? "contain" : "cover"}`;

    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      canvas.style.width = `${cssWidth}px`;
      canvas.style.height = `${cssHeight}px`;
    }

    const requested = frameIndexRef.current;
    const nearest = nearestLoadedIndex(loadedRef.current, requested);
    if (
      !force &&
      nearest === drawnIndexRef.current &&
      sizeKey === sizeKeyRef.current
    ) {
      return;
    }

    if (nearest < 0 || !imagesRef.current[nearest]) {
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--black").trim() || "#000";
      ctx.fillRect(0, 0, pixelWidth, pixelHeight);
      drawnIndexRef.current = -1;
      sizeKeyRef.current = sizeKey;
      return;
    }

    drawFrame(
      ctx,
      imagesRef.current[nearest]!,
      pixelWidth,
      pixelHeight,
      contain,
    );
    drawnIndexRef.current = nearest;
    sizeKeyRef.current = sizeKey;
  };

  useMotionValueEvent(smoothProgress, "change", (value) => {
    const next = Math.round(clamp(value) * LAST_FRAME);
    if (next === frameIndexRef.current) return;
    frameIndexRef.current = next;
    drawCurrentFrame();
  });

  useEffect(() => {
    if (reducedMotion) return;

    let cancelled = false;
    let loadedCount = 0;
    const images = Array.from({ length: FRAME_COUNT }, () => null) as (
      | HTMLImageElement
      | null
    )[];
    const loaded = Array.from({ length: FRAME_COUNT }, () => false);
    imagesRef.current = images;
    loadedRef.current = loaded;
    drawnIndexRef.current = -1;

    const markLoaded = (index: number, image: HTMLImageElement) => {
      if (cancelled) return;
      images[index] = image;
      loaded[index] = true;
      loadedCount += 1;
      setLoadPercent(Math.round((loadedCount / FRAME_COUNT) * 100));
      if (index === 0) setFirstFrameReady(true);
      const current = frameIndexRef.current;
      const nearest = nearestLoadedIndex(loaded, current);
      if (nearest === index || drawnIndexRef.current < 0) {
        drawCurrentFrame(true);
      }
    };

    const loadFrame = (index: number) =>
      new Promise<void>((resolve) => {
        const image = new Image();
        image.decoding = "async";
        image.onload = () => {
          const finish = () => {
            markLoaded(index, image);
            resolve();
          };
          if (typeof image.decode === "function") {
            image.decode().then(finish).catch(finish);
          } else {
            finish();
          }
        };
        image.onerror = () => resolve();
        image.src = frameSrc(index);
      });

    const loadRange = async (start: number, end: number, concurrency: number) => {
      const queue = Array.from({ length: end - start }, (_, i) => start + i);
      const workers = Array.from(
        { length: Math.min(concurrency, queue.length) },
        async () => {
          while (queue.length && !cancelled) {
            const index = queue.shift();
            if (index === undefined) return;
            await loadFrame(index);
          }
        },
      );
      await Promise.all(workers);
    };

    const preload = async () => {
      await loadRange(0, INITIAL_PRELOAD, INITIAL_PRELOAD);
      if (cancelled) return;
      setSequenceReady(true);
      drawCurrentFrame(true);
      await loadRange(INITIAL_PRELOAD, FRAME_COUNT, 6);
    };

    const readyFallback = window.setTimeout(() => {
      if (cancelled) return;
      setSequenceReady(true);
      drawCurrentFrame(true);
    }, 8000);

    void preload();

    const onResize = () => {
      sizeKeyRef.current = "";
      drawCurrentFrame(true);
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);

    const tick = () => {
      if (cancelled) return;
      const next = Math.round(clamp(smoothProgress.get()) * LAST_FRAME);
      if (next !== frameIndexRef.current) {
        frameIndexRef.current = next;
      }
      drawCurrentFrame();
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.clearTimeout(readyFallback);
      window.cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      images.forEach((image) => {
        if (!image) return;
        image.onload = null;
        image.onerror = null;
        image.src = "";
      });
      imagesRef.current = Array.from({ length: FRAME_COUNT }, () => null);
      loadedRef.current = Array.from({ length: FRAME_COUNT }, () => false);
    };
  }, [reducedMotion, smoothProgress]);

  if (reducedMotion) {
    return <StaticHero />;
  }

  return (
    <section
      id="engineering"
      ref={sectionRef}
      className="relative h-[350vh] bg-black"
      aria-label="VIXEN V-20 exploded-view scroll sequence"
    >
      <div
        ref={stageRef}
        className="sticky top-0 h-screen overflow-hidden bg-black supports-[height:100svh]:h-[100svh]"
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={ARIA_LABEL}
          className="absolute inset-0 h-full w-full max-w-none"
        />

        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_46%,rgba(0,0,0,0.5)_100%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-black via-black/65 to-transparent md:h-[34%]"
          aria-hidden="true"
        />

        {!sequenceReady ? (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black">
            {firstFrameReady ? (
              <div className="absolute inset-0 bg-black/55" aria-hidden="true" />
            ) : null}
            <p className={`relative ${EYEBROW}`}>VIXEN V-20</p>
            <p
              className={`relative mt-6 ${DISPLAY} text-6xl text-white md:text-8xl`}
            >
              {String(loadPercent).padStart(2, "0")}
            </p>
          </div>
        ) : null}

        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-[max(4.5rem,env(safe-area-inset-bottom))] z-20 px-6 md:bottom-20 md:left-12 md:right-auto md:max-w-3xl md:px-0"
          style={{ opacity: scene1Opacity, y: scene1Y }}
        >
          <p className={`${EYEBROW} mb-4`}>VIXEN V-20</p>
          <h2
            className={`${DISPLAY} max-w-[12ch] text-4xl leading-[0.9] text-white md:text-6xl lg:text-7xl`}
          >
            Every part. Perfectly placed.
          </h2>
          <motion.p
            className="mt-6 font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.34em] text-white/70 uppercase"
            style={{ opacity: scrollHintOpacity }}
          >
            Scroll to explode
          </motion.p>
        </motion.div>

        <OverlayCopy
          progress={smoothProgress}
          range={[0.13, 0.18, 0.47, 0.53]}
          className="inset-x-0 bottom-[max(4.5rem,env(safe-area-inset-bottom))] px-6 md:bottom-20 md:left-12 md:right-auto md:max-w-2xl md:px-0"
        >
          <h2
            className={`${DISPLAY} max-w-[12ch] text-4xl leading-[0.9] text-white md:text-6xl lg:text-7xl`}
          >
            Engineered, piece by piece.
          </h2>
        </OverlayCopy>

        <OverlayCopy
          progress={smoothProgress}
          range={[0.53, 0.56, 0.63, 0.67]}
          className="inset-x-0 bottom-[max(4.5rem,env(safe-area-inset-bottom))] px-6 text-center md:bottom-16"
        >
          <p className="font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.28em] text-white/70 uppercase md:text-[11px]">
            Front suspension · Disc brakes · Mudguards
          </p>
        </OverlayCopy>

        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-[max(3.75rem,env(safe-area-inset-bottom))] z-20 flex flex-col items-center px-6 text-center"
          style={{ opacity: scene4Opacity, y: scene4Y }}
        >
          <h2
            className={`${DISPLAY} text-4xl tracking-[0.16em] text-white md:text-6xl lg:text-7xl`}
          >
            VIXEN V-20
          </h2>
          <CtaLink />
        </motion.div>        
      </div>
    </section>
  );
}
