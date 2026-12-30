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

const FRAME_START = 8;
const FRAME_END = 66;
const FRAME_COUNT = FRAME_END - FRAME_START + 1;
const LAST_FRAME = FRAME_COUNT - 1;
const INITIAL_PRELOAD = 24;
const ACCENT = "var(--studio)";
const FRAME_DIR = "/assets/frames/vixen-frames";
const FINAL_FRAME_SRC = `${FRAME_DIR}/frame-${String(FRAME_END).padStart(3, "0")}.jpg`;
const ARIA_LABEL = "Black VIXEN mountain bicycle with neon yellow-green accents, shown in a dark cinematic studio";

const DISPLAY = "font-[family-name:var(--font-archivo)] font-light tracking-[-0.04em]";
const EYEBROW = "font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.42em] text-[var(--studio)] uppercase md:text-[11px]";

function GlassPanel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`vixen-glass backdrop-blur-[28px] backdrop-saturate-150 transition-[backdrop-filter] duration-500 hover:backdrop-blur-[36px] rounded-3xl ${className}`}>
      {children}
    </div>
  );
}

function frameSrc(index: number): string {
  return `${FRAME_DIR}/frame-${String(index + FRAME_START).padStart(3, "0")}.jpg`;
}

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

function sceneFromProgress(progress: number): number {
  if (progress < 0.2) return 1;
  if (progress < 0.47) return 2;
  if (progress < 0.73) return 3;
  return 4;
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

function drawCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number,
): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--black").trim() || "#000";
  ctx.fillRect(0, 0, width, height);

  const imageRatio = image.naturalWidth / image.naturalHeight;
  const canvasRatio = width / height;
  let drawWidth = width;
  let drawHeight = height;

  if (imageRatio > canvasRatio) {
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
    <a href="#" className="pointer-events-auto group mt-8 inline-flex min-h-12 items-center gap-4 bg-[var(--studio)] px-7 text-[11px] tracking-[0.28em] text-black uppercase transition-transform duration-300 hover:translate-x-1">
      <span>Message for price</span>
      <span aria-hidden="true" className="inline-block h-px w-8 bg-black transition-all duration-300 group-hover:w-12" />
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
  const y = useTransform(progress, range, [36, 0, 0, -22]);

  return (
    <motion.div
      className={`pointer-events-none absolute z-20 ${className}`}
      style={{ opacity, y }}
    >
      {children}
    </motion.div>
  );
}

function StageChrome({
  progress,
  scene,
}: {
  progress: MotionValue<number>;
  scene: number;
}) {
  const progressScale = useTransform(progress, [0, 1], [0, 1]);
  const percent = useTransform(progress, (value) =>
    String(Math.round(clamp(value) * 100)).padStart(2, "0"),
  );

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start  justify-between px-6 pt-24 md:px-12 md:pt-28" aria-hidden="true">
        <p className={EYEBROW}>
          {String(scene).padStart(2, "0")}
          <span className="mx-2 text-white/35">/</span>
          <span className="text-white/45">04</span>
        </p>
        
      </div>    
    </>
  );
}

function StaticHero() {
  return (
    <section
      id="bicycle"
      className="relative h-screen overflow-hidden bg-black supports-[height:100svh]:h-[100svh]"
      aria-label={ARIA_LABEL}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={FINAL_FRAME_SRC}
        alt={ARIA_LABEL}
        className="absolute inset-0 h-full w-full max-w-none object-cover object-center"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_38%,rgba(0,0,0,0.62)_100%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-black via-black/75 to-transparent"
        aria-hidden="true"
      />
      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-start px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] md:items-center md:px-12 md:text-center">
        <p className={`${EYEBROW} mb-5`}>VIXEN</p>
        <h1 className={`${DISPLAY} text-5xl text-white md:text-7xl lg:text-8xl`}>
          Under the lights.
        </h1>
        <CtaLink />
      </div>
    </section>
  );
}

export function VixenScrollStory() {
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
  const [scene, setScene] = useState(1);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 78,
    damping: 26,
    mass: 0.38,
    restDelta: 0.0004,
  });

  const scene1Opacity = useTransform(smoothProgress, [0, 0.12, 0.2], [1, 1, 0]);
  const scene1Y = useTransform(smoothProgress, [0, 0.12, 0.2], [0, 0, -22]);
  const scrollHintOpacity = useTransform(smoothProgress, [0, 0.04], [1, 0]);
  const scene4Opacity = useTransform(
    smoothProgress,
    [0.73, 0.78, 1, 1],
    [0, 1, 1, 1],
  );
  const scene4Y = useTransform(
    smoothProgress,
    [0.73, 0.78, 1, 1],
    [36, 0, 0, 0],
  );

  useMotionValueEvent(smoothProgress, "change", (value) => {
    const nextScene = sceneFromProgress(clamp(value));
    setScene((current) => (current === nextScene ? current : nextScene));
  });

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
    const sizeKey = `${pixelWidth}x${pixelHeight}`;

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

    drawCover(ctx, imagesRef.current[nearest]!, pixelWidth, pixelHeight);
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

    const tick = () => {
      if (cancelled) return;
      const next = Math.round(clamp(smoothProgress.get()) * LAST_FRAME);
      if (next !== frameIndexRef.current) {
        frameIndexRef.current = next;
        drawCurrentFrame();
      } else {
        drawCurrentFrame();
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", onResize);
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
      id="bicycle"
      ref={sectionRef}
      className="relative h-[500vh] bg-black"
      aria-label="VIXEN cinematic scroll sequence"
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
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.58)_100%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/70 to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-black via-black/70 to-transparent md:h-[38%] md:from-black/85 md:via-black/40"
          aria-hidden="true"
        />

        {!sequenceReady ? (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black">
            {firstFrameReady ? (
              <div className="absolute inset-0 bg-black/60" aria-hidden="true" />
            ) : null}
            <p className={`relative ${EYEBROW}`}>VIXEN</p>
            <p
              className={`relative mt-6 ${DISPLAY} text-6xl text-white md:text-8xl`}
            >
              {String(loadPercent).padStart(2, "0")}
            </p>
            <div className="relative mt-8 h-px w-40 overflow-hidden bg-white/15">
              <div
                className="h-full bg-[var(--studio)] transition-[width] duration-200"
                style={{ width: `${loadPercent}%` }}
              />
            </div>
          </div>
        ) : (
          <StageChrome progress={smoothProgress} scene={scene} />
        )}

        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-[max(4.75rem,env(safe-area-inset-bottom))] z-20 px-6 md:bottom-24 md:left-12 md:right-auto md:max-w-3xl md:px-0"
          style={{ opacity: scene1Opacity, y: scene1Y }}
        >
          <GlassPanel className="w-full max-w-4xl px-5 py-5 md:w-fit md:px-7 md:py-6">
            <div className="mb-5 flex items-center gap-4">
              <span className="h-px w-10 bg-[var(--studio)]" aria-hidden="true" />
              <p className={EYEBROW}>VIXEN</p>
            </div>
            <h1 className={`${DISPLAY} text-5xl leading-[0.88] text-white md:text-7xl lg:text-8xl`}>
              Under the lights.
            </h1>
            <p>Lorem ipsum is dummy or placeholder text used in design, publishing, and web development to preview layouts and fonts without real copy distracting from the visual structure.</p>
            <motion.div
              className="mt-8 flex items-center gap-4"
              style={{ opacity: scrollHintOpacity }}
            >
              <span
                className="block h-10 w-px origin-top bg-[var(--studio)]"
                aria-hidden="true"
              />
              <p className="font-[family-name:var(--font-jetbrains)] text-[10px] tracking-[0.38em] text-white/70 uppercase">
                Scroll
              </p>
            </motion.div>
          </GlassPanel>
        </motion.div>

        <OverlayCopy
          progress={smoothProgress}
          range={[0.2, 0.245, 0.41, 0.47]}
          className="inset-x-0 bottom-[max(4.75rem,env(safe-area-inset-bottom))] px-6 md:bottom-24 md:left-12 md:right-auto md:max-w-2xl md:px-0"
        >
          <GlassPanel className="w-full max-w-4xl px-5 py-5 md:w-fit md:px-7 md:py-6">
            <div className="mb-5 flex items-center gap-4">
              <span className="h-px w-10 bg-[var(--studio)]" aria-hidden="true" />
              <p className={EYEBROW}>02</p>
            </div>
            <h2 className={`${DISPLAY} text-5xl leading-[0.88] text-white md:text-7xl lg:text-8xl`}
            >Every detail, up close</h2>
            <p>Lorem ipsum is dummy or placeholder text used in design, publishing, and web development to preview layouts and fonts without real copy distracting from the visual structure.
            </p>
          </GlassPanel>
        </OverlayCopy>

        <OverlayCopy
          progress={smoothProgress}
          range={[0.47, 0.515, 0.67, 0.73]}
          className="inset-x-0 bottom-[max(4.75rem,env(safe-area-inset-bottom))] px-6 md:bottom-24 md:left-12 md:right-auto md:max-w-2xl md:px-0"
        >
          <GlassPanel className="w-full max-w-4xl px-5 py-5 md:ml-auto md:w-fit md:px-7 md:py-6">
            <div className="mb-5 flex items-center gap-4">
              <span className="h-px w-10 bg-[var(--studio)]" aria-hidden="true" />
              <p className={EYEBROW}>03</p>
            </div>
            <h2 className={`${DISPLAY} text-5xl leading-[0.88] text-white md:text-7xl lg:text-8xl`}>Built to move</h2>
            <p>Lorem ipsum is dummy or placeholder text used in design, publishing, and web development to preview layouts and fonts without real copy distracting from the visual structure.</p>
          </GlassPanel>
        </OverlayCopy>

        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-[max(4.75rem,env(safe-area-inset-bottom))] z-20 px-6 md:bottom-24 md:left-12 md:right-auto md:max-w-3xl md:px-0"
          style={{ opacity: scene4Opacity, y: scene4Y }}
        >
          <GlassPanel className="w-full max-w-4xl px-5 py-5 md:ml-auto md:w-fit md:px-7 md:py-6">
            <div className="mb-5 flex items-center justify-start gap-4">
              <span className="h-px w-10 bg-[var(--studio)]" aria-hidden="true" />
              <p className={EYEBROW}>04</p>
            </div>
            <h2 className={`${DISPLAY} text-6xl tracking-[0.18em] text-white md:text-8xl lg:text-9xl`}>VIXEN</h2>
            <p>Lorem ipsum is dummy or placeholder text used in design, publishing, and web development to preview layouts and fonts without real copy distracting from the visual structure.</p>
            <CtaLink />
          </GlassPanel>
        </motion.div>
      </div>
    </section>
  );
}
