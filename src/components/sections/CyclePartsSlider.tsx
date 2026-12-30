"use client";

import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { cycleParts } from "@/data/cycle-parts";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const ACCENT = "var(--studio)";
const VH_PER_SLIDE = 30;
const VISIBLE_RANGE = 2;
const DISPLAY = "font-[family-name:var(--font-bebas-neue)] tracking-[0.04em]";
const MONO = "font-[family-name:var(--font-jetbrains)]";

type PartFamily =
  | "Braking"
  | "Hubs"
  | "Drivetrain"
  | "Contact"
  | "Chassis";

const FAMILY_BY_ID: Record<string, PartFamily> = {
  "brake-pad": "Braking",
  "brake-lever": "Braking",
  "disc-caliper": "Braking",
  cables: "Braking",
  "brake-lever-box": "Braking",
  "brake-cable-pouch": "Braking",
  "chrome-hub-angle": "Hubs",
  "black-disc-hub": "Hubs",
  "black-hub": "Hubs",
  "guarded-crankset-drive": "Drivetrain",
  "crank-arm-inner": "Drivetrain",
  "triple-crankset": "Drivetrain",
  "chrome-crankset": "Drivetrain",
  freewheel: "Drivetrain",
  "freewheel-cluster": "Drivetrain",
  chain: "Drivetrain",
  "bottom-bracket": "Drivetrain",
  "graphic-saddle": "Contact",
  "black-saddle": "Contact",
  "alloy-pedal": "Contact",
  stem: "Contact",
  kickstand: "Chassis",
  "headset-cup": "Chassis",
  "bottle-cage": "Chassis",
  bottle: "Chassis",
  "mudguards-black": "Chassis",
  rim: "Chassis",
};

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function familyOf(id: string): PartFamily {
  return FAMILY_BY_ID[id] ?? "Chassis";
}

type PlateProps = {
  part: (typeof cycleParts)[number];
  index: number;
  active: number;
  slideProgress: MotionValue<number>;
  spacing: number;
  compact: boolean;
  onSelect: (index: number) => void;
};

function PartPlate({
  part,
  index,
  active,
  slideProgress,
  spacing,
  compact,
  onSelect,
}: PlateProps) {
  const isActive = index === active;
  const offset = useTransform(slideProgress, (value) => index - value);
  const x = useTransform(offset, (value) => value * spacing);
  const y = useTransform(offset, (value) => Math.abs(value) * (compact ? 18 : 28));
  const rotateY = useTransform(offset, (value) => value * (compact ? -16 : -24));
  const rotateZ = useTransform(offset, (value) => value * (compact ? -2 : -3.5));
  const scale = useTransform(offset, (value) => {
    const abs = Math.abs(value);
    return abs < 0.08 ? 1 : Math.max(0.62, 0.86 - abs * 0.08);
  });
  const opacity = useTransform(offset, (value) =>
    Math.max(0, 1 - Math.abs(value) * 0.38),
  );
  const zIndex = useTransform(offset, (value) => 30 - Math.round(Math.abs(value) * 4));
  const blur = useTransform(offset, (value) => Math.min(8, Math.abs(value) * 3.2));
  const filter = useMotionTemplate`blur(${blur}px)`;

  return (
    <motion.div
      className="absolute top-1/2 left-1/2 w-[min(84vw,420px)] -translate-x-1/2 -translate-y-1/2 md:w-[min(42vw,520px)]"
      style={{
        x,
        y,
        rotateY,
        rotateZ,
        scale,
        opacity,
        zIndex,
        filter,
        transformStyle: "preserve-3d",
      }}
    >
      <button
        type="button"
        className="group relative block aspect-square w-full overflow-hidden text-left shadow-[0_40px_90px_rgba(0,0,0,0.55)]"
        style={{
          backgroundColor: "var(--white)",
          border: isActive ? "1px solid var(--studio)" : "1px solid rgba(255,255,255,0.12)",
        }}
        aria-label={isActive ? `${part.name}, current part` : `Show ${part.name}`}
        aria-current={isActive ? "true" : undefined}
        onClick={() => onSelect(index)}
      >
        <Image
          src={part.src}
          alt={isActive ? part.alt : ""}
          fill
          sizes="(max-width: 767px) 78vw, 520px"
          className="object-contain p-3 md:p-4"
          draggable={false}
          priority={index < 2}
        />
        <span
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_62%,rgba(5,5,5,0.08))]"
          aria-hidden="true"
        />
        {isActive ? (
          <>
            <span className="pointer-events-none absolute top-3 left-3 h-5 w-5 border-t border-l border-[var(--studio)]" />
            <span className="pointer-events-none absolute top-3 right-3 h-5 w-5 border-t border-r border-[var(--studio)]" />
            <span className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b border-l border-[var(--studio)]" />
            <span className="pointer-events-none absolute right-3 bottom-3 h-5 w-5 border-r border-b border-[var(--studio)]" />
            <span
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[var(--studio)]/80"
              aria-hidden="true"
            />
          </>
        ) : (
          <span className="pointer-events-none absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/10" />
        )}
      </button>
    </motion.div>
  );
}

export function CyclePartsSlider() {
  const reducedMotion = useReducedMotion();
  const count = cycleParts.length;
  const lastIndex = Math.max(count - 1, 0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const filmstripRef = useRef<HTMLDivElement | null>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [active, setActive] = useState(0);
  const [compact, setCompact] = useState(false);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const tiltX = useSpring(pointerY, { stiffness: 120, damping: 18, mass: 0.4 });
  const tiltY = useSpring(pointerX, { stiffness: 120, damping: 18, mass: 0.4 });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const slideProgress = useTransform(scrollYProgress, [0, 1], [0, lastIndex]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.05], [1, 0]);
  const ringRotate = useTransform(scrollYProgress, [0, 1], [0, 280]);
  const scanY = useTransform(slideProgress, (value) => {
    const local = value - Math.floor(value);
    return `${local * 100}%`;
  });

  const activePart = cycleParts[active] ?? cycleParts[0];
  const activeFamily = familyOf(activePart.id);
  const previousPart = cycleParts[active - 1];
  const nextPart = cycleParts[active + 1];

  const scrollToY = useCallback(
    (top: number) => {
      window.scrollTo({
        top,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [reducedMotion],
  );

  const scrollToSlide = useCallback(
    (index: number) => {
      const section = sectionRef.current;
      if (!section) return;
      const clamped = clamp(index, 0, lastIndex);
      const start = section.offsetTop;
      const distance = Math.max(section.offsetHeight - window.innerHeight, 0);
      const progress = lastIndex === 0 ? 0 : clamped / lastIndex;
      scrollToY(start + progress * distance);
    },
    [lastIndex, scrollToY],
  );

  const goNext = useCallback(() => {
    if (active >= lastIndex) {
      const section = sectionRef.current;
      if (!section) return;
      scrollToY(section.offsetTop + section.offsetHeight);
      return;
    }
    scrollToSlide(active + 1);
  }, [active, lastIndex, scrollToSlide, scrollToY]);

  const goPrev = useCallback(() => {
    scrollToSlide(active - 1);
  }, [active, scrollToSlide]);

  useMotionValueEvent(slideProgress, "change", (value) => {
    const next = clamp(Math.round(value), 0, lastIndex);
    setActive((current) => (current === next ? current : next));
  });

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const thumb = thumbRefs.current[active];
    const strip = filmstripRef.current;
    if (!thumb || !strip) return;
    const left = thumb.offsetLeft - strip.clientWidth / 2 + thumb.clientWidth / 2;
    strip.scrollTo({
      left,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [active, reducedMotion]);

  const visibleParts = useMemo(() => {
    return cycleParts
      .map((part, index) => ({ part, index }))
      .filter((item) => Math.abs(item.index - active) <= VISIBLE_RANGE);
  }, [active]);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      goNext();
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      goPrev();
    }
  };

  const onStageMove = (event: MouseEvent<HTMLDivElement>) => {
    if (compact || reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width - 0.5) * 14;
    const py = ((event.clientY - rect.top) / rect.height - 0.5) * -10;
    pointerX.set(px);
    pointerY.set(py);
  };

  const onStageLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const spacing = compact ? 196 : 268;

  if (reducedMotion) {
    return (
      <section
        id="parts"
        className="relative isolate bg-[var(--black)] px-5 py-20 text-white md:px-10"
        aria-labelledby="parts-heading"
      >
        <div className="mx-auto max-w-7xl">
          <p className={`${MONO} text-[10px] tracking-[0.42em] text-[var(--studio)] uppercase`}>
            Cycle parts
          </p>
          <h2
            id="parts-heading"
            className={`${DISPLAY} mt-4 text-6xl leading-none text-white md:text-8xl`}
          >
            Component lab
          </h2>
          <ul className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {cycleParts.map((part, index) => (
              <li
                key={part.id}
                className="p-3 text-[var(--black)]"
                style={{ backgroundColor: "var(--white)" }}
              >
                <span className="relative block aspect-square">
                  <Image
                    src={part.src}
                    alt={part.alt}
                    fill
                    sizes="(max-width: 767px) 45vw, 240px"
                    className="object-contain p-3"
                  />
                </span>
                <p className={`${MONO} mt-3 text-[10px] tracking-[0.22em] text-black/45 uppercase`}>
                  {pad(index + 1)} · {familyOf(part.id)}
                </p>
                <p className={`${DISPLAY} mt-1 text-2xl leading-none`}>{part.name}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  return (
    <section
      id="parts"
      ref={sectionRef}
      className="relative isolate bg-[var(--black)] text-white"
      style={{ height: `${count * VH_PER_SLIDE}vh` }}
      aria-labelledby="parts-heading"
      aria-roledescription="scroll gallery"
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <div className="sticky top-0 h-screen overflow-hidden supports-[height:100svh]:h-[100svh]">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,color-mix(in_srgb,var(--studio)_14%,transparent),transparent_32%),radial-gradient(circle_at_12%_88%,color-mix(in_srgb,var(--white)_5%,transparent),transparent_26%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.16] [background-image:linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:84px_84px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-px bg-white/10 md:left-10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-px bg-white/10 md:right-10"
          aria-hidden="true"
        />

        <AnimatePresence mode="wait">
          <motion.p
            key={activePart.id}
            className={`${DISPLAY} pointer-events-none absolute top-[18%] left-1/2 hidden w-[120%] -translate-x-1/2 text-center text-[16vw] leading-none text-white/[0.045] select-none md:block`}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.35 }}
            aria-hidden="true"
          >
            {activePart.name}
          </motion.p>
        </AnimatePresence>

        <div className="relative mx-auto flex h-full w-full max-w-[1440px] flex-col px-5 pt-[max(4.75rem,env(safe-area-inset-top))] pb-5 md:px-12 md:pt-24 md:pb-7">
          <header className="flex items-start justify-between gap-4">
            <div>
              <div className="mb-3 flex items-center gap-3">
                <span className="h-px w-8 bg-[var(--studio)]" aria-hidden="true" />
                <p className={`${MONO} text-[10px] tracking-[0.4em] text-[var(--studio)] uppercase`}>
                  Cycle parts
                </p>
              </div>
              <h2
                id="parts-heading"
                className={`${DISPLAY} text-5xl leading-[0.82] text-white md:text-7xl`}
              >
                Component lab
              </h2>
            </div>
            <div className="text-right">
              <p className={`${MONO} text-[10px] tracking-[0.32em] text-white/40 uppercase`}>
                Archive
              </p>
              <p className={`${DISPLAY} mt-1 text-4xl leading-none text-white md:text-5xl`}>
                {pad(active + 1)}
                <span className="text-white/30">/{pad(count)}</span>
              </p>
            </div>
          </header>

          <div className="relative mt-3 grid min-h-0 flex-1 items-center gap-4 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-8">
            <div
              className="relative h-[min(56vh,480px)] w-full overflow-hidden md:h-[min(58vh,560px)]"
              style={{ perspective: 1600 }}
              onMouseMove={onStageMove}
              onMouseLeave={onStageLeave}
            >            

              <motion.div
                className="absolute inset-0"
                style={{
                  rotateX: tiltX,
                  rotateY: tiltY,
                  transformStyle: "preserve-3d",
                }}
              >
                {visibleParts.map(({ part, index }) => (
                  <PartPlate
                    key={part.id}
                    part={part}
                    index={index}
                    active={active}
                    slideProgress={slideProgress}
                    spacing={spacing}
                    compact={compact}
                    onSelect={scrollToSlide}
                  />
                ))}
              </motion.div>             
            </div>

            <aside className="relative z-20 hidden bg-gradient-to-l from-[var(--black)] via-[var(--black)]/92 to-transparent py-4 pl-6 lg:block">
              <p className={`${MONO} text-[10px] tracking-[0.34em] text-[var(--studio)] uppercase`}>
                {activeFamily}
              </p>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePart.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.28 }}
                >
                  <h3 className={`${DISPLAY} mt-3 text-5xl leading-[0.86] text-white`}>
                    {activePart.name}
                  </h3>
                  <p className="mt-4 text-sm leading-6 text-white/62">{activePart.alt}</p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-8 space-y-3 border-t border-white/10 pt-5">
                {previousPart ? (
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-3 text-left text-white/50 transition-colors hover:text-white"
                    onClick={() => scrollToSlide(active - 1)}
                  >
                    <span className={`${MONO} text-[10px] tracking-[0.24em] uppercase`}>
                      Prev {pad(active)}
                    </span>
                    <span className={`${DISPLAY} text-xl`}>{previousPart.name}</span>
                  </button>
                ) : null}
                {nextPart ? (
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-3 text-left text-white/70 transition-colors hover:text-[var(--studio)]"
                    onClick={() => scrollToSlide(active + 1)}
                  >
                    <span className={`${MONO} text-[10px] tracking-[0.24em] uppercase`}>
                      Next {pad(active + 2)}
                    </span>
                    <span className={`${DISPLAY} text-xl`}>{nextPart.name}</span>
                  </button>
                ) : (
                  <p className={`${MONO} text-[10px] tracking-[0.24em] text-white/40 uppercase`}>
                    End of archive
                  </p>
                )}
              </div>

              <div className="mt-8 flex items-center gap-3">
                <button
                  type="button"
                  className="flex h-12 w-12 items-center justify-center rounded-full text-white transition-colors hover:text-[var(--studio)]"
                  style={{ border: "1px solid rgba(255,255,255,0.18)" }}
                  aria-label="Previous part"
                  onClick={goPrev}
                >
                  ←
                </button>
                <button
                  type="button"
                  className="flex h-12 min-w-12 items-center justify-center rounded-full px-5 text-[var(--black)] transition-transform hover:scale-105"
                  style={{ backgroundColor: ACCENT }}
                  aria-label={
                    active >= lastIndex ? "Continue to next section" : "Next part"
                  }
                  onClick={goNext}
                >
                  →
                </button>
                <motion.p
                  className={`${MONO} ml-1 text-[10px] tracking-[0.3em] text-white/45 uppercase`}
                  style={{ opacity: hintOpacity }}
                >
                  Scroll
                </motion.p>
              </div>
            </aside>
          </div>

          <div className="relative z-20 mt-3 lg:hidden" aria-live="polite">
            <p className={`${MONO} text-[10px] tracking-[0.3em] text-[var(--studio)] uppercase`}>
              {pad(active + 1)} · {activeFamily}
            </p>
            <AnimatePresence mode="wait">
              <motion.p
                key={activePart.id}
                className={`${DISPLAY} mt-1 text-4xl leading-none text-white`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24 }}
              >
                {activePart.name}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="relative z-20 mt-4">
            <div className="mb-3 flex items-center gap-3">
              <div className="h-px flex-1 overflow-hidden bg-white/10" aria-hidden="true">
                <motion.div
                  className="h-full origin-left bg-[var(--studio)]"
                  style={{ scaleX: scrollYProgress }}
                />
              </div>
              <p className={`${MONO} text-[10px] tracking-[0.24em] text-white/40 uppercase`}>
                {pad(Math.round(((active + 1) / count) * 100))}%
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
