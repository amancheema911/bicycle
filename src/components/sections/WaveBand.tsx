"use client";

import { useEffect, useId, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const PHRASE = "ENGINEERING THE ART OF MOTION";
const TAIL = "VIXEN HOLDS THE LINE";
const REPEATS = 14;
const BADGE_COUNT = 6;
const MID_Y = 330;
const AMPLITUDE = 128;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function buildWavePath(phase: number) {
  const startX = -3200;
  const endX = 8000;
  const step = 400;
  const lift = Math.cos(phase) * 10;
  let d = `M ${startX},${MID_Y + Math.sin(phase) * 8}`;

  for (let x = startX, index = 0; x < endX; x += step, index += 1) {
    const direction = index % 2 === 0 ? 1 : -1;
    const controlY = MID_Y + direction * (AMPLITUDE + lift);
    d += ` Q ${x + step / 2},${controlY} ${x + step},${MID_Y}`;
  }

  return d;
}

function sectionProgress(section: HTMLElement) {
  const rect = section.getBoundingClientRect();
  const view = window.innerHeight || 1;
  return clamp((view - rect.top) / (view + rect.height), 0, 1);
}

export function WaveBand() {
  const reducedMotion = useReducedMotion();
  const reactId = useId().replace(/:/g, "");
  const pathId = `wave-band-path-${reactId}`;
  const sectionRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const textPathRef = useRef<SVGTextPathElement | null>(null);
  const badgeRefs = useRef<Array<SVGGElement | null>>([]);
  const frameRef = useRef(0);
  const phrase = Array.from(
    { length: REPEATS },
    () => `${PHRASE}      ${TAIL}      `,
  ).join("");

  useEffect(() => {
    const paint = () => {
      const section = sectionRef.current;
      const path = pathRef.current;
      const textPath = textPathRef.current;
      if (!section || !path || !textPath) return;

      const progress = reducedMotion ? 0.42 : sectionProgress(section);
      path.setAttribute("d", buildWavePath(reducedMotion ? 0.35 : progress * Math.PI * 1.6));

      const length = path.getTotalLength();
      const travel = reducedMotion ? length * 0.26 : length * (0.18 + progress * 0.24);
      textPath.setAttribute("startOffset", String(travel));

      badgeRefs.current.forEach((badge, index) => {
        if (!badge) return;
        const distance = (travel + 640 + index * 980) % length;
        const point = path.getPointAtLength(distance);
        const ahead = path.getPointAtLength(Math.min(distance + 2, length));
        const angle = (Math.atan2(ahead.y - point.y, ahead.x - point.x) * 180) / Math.PI;
        const visible = point.x > -120 && point.x < 1720;
        badge.setAttribute(
          "transform",
          `translate(${point.x} ${point.y - 78}) rotate(${angle * 0.35})`,
        );
        badge.style.visibility = visible ? "visible" : "hidden";
      });
    };

    const scheduleUpdate = () => {
      if (frameRef.current) return;
      frameRef.current = window.requestAnimationFrame(() => {
        frameRef.current = 0;
        paint();
      });
    };

    paint();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      window.cancelAnimationFrame(frameRef.current);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [reducedMotion]);

  return (
    <section ref={sectionRef} className="wave-band" aria-label={`${PHRASE}. ${TAIL}.`}>      
      <svg
        className="wave-band__svg"
        viewBox="-80 60 1760 540"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <path ref={pathRef} id={pathId} d={buildWavePath(0.35)} fill="none" />
          <filter id={`wave-band-grain-${reactId}`} x="-10%" y="-40%" width="120%" height="180%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="2"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>

        <use href={`#${pathId}`} className="wave-band__tape-shadow" />
        <use href={`#${pathId}`} className="wave-band__tape" />
        <text className="wave-band__text" dy="0.35em">
          <textPath ref={textPathRef} href={`#${pathId}`} startOffset="0">
            {phrase}
          </textPath>
        </text>

        <use
          href={`#${pathId}`}
          className="wave-band__tape-grain"
          filter={`url(#wave-band-grain-${reactId})`}
        />
      </svg>
    </section>
  );
}
