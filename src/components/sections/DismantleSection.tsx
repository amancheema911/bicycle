"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollProgress } from "@/components/animations/ScrollProgress";
import { ScrollSequence } from "@/components/animations/ScrollSequence";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { getFrameSrc, siteConfig } from "@/config/site-config";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { clamp, scrollHeightForFrames } from "@/lib/frame-utils";

export function DismantleSection() {
  const wrapperRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const calloutRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reduced = useReducedMotion();
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const update = () => setMobile(window.innerWidth < siteConfig.breakpoint);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const onProgress = useCallback((progress: number) => {
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${progress})`;
    }
    if (titleRef.current) {
      const titleOpacity = progress < 0.18 ? 1 : clamp(1 - (progress - 0.18) / 0.12);
      titleRef.current.style.opacity = String(titleOpacity);
    }

    const start = siteConfig.chapters.dismantleCalloutsStart;
    siteConfig.callouts.forEach((_, index) => {
      const node = calloutRefs.current[index];
      if (!node) return;
      const localStart = start + index * 0.06;
      const opacity = clamp((progress - localStart) / 0.05);
      node.style.opacity = String(opacity);
      node.setAttribute("aria-hidden", opacity < 0.08 ? "true" : "false");
    });
  }, []);

  const height = reduced
    ? "auto"
    : mobile
      ? scrollHeightForFrames(
          siteConfig.frames.dismantle.count,
          20,
          Number.parseInt(siteConfig.sections.dismantleHeightMobile, 10),
        )
      : scrollHeightForFrames(
          siteConfig.frames.dismantle.count,
          20,
          Number.parseInt(siteConfig.sections.dismantleHeight, 10),
        );

  if (reduced) {
    const assembled = getFrameSrc(siteConfig.frames.dismantle, 0, mobile);
    const exploded = getFrameSrc(
      siteConfig.frames.dismantle,
      Math.max(0, siteConfig.frames.dismantle.count - 1),
      mobile,
    );

    return (
      <section id="engineering" className="dismantle-reduced">
        <SectionLabel>03 — PRECISION ENGINEERING</SectionLabel>
        <h2>Look closer.</h2>
        <figure>
          <Image
            src={assembled}
            alt="Assembled VIXEN road bicycle"
            width={1600}
            height={900}
          />
        </figure>
        <figure>
          <Image
            src={exploded}
            alt="Exploded view of the VIXEN bicycle"
            width={1600}
            height={900}
          />
        </figure>
        <ul className="dismantle-reduced__list">
          {siteConfig.callouts.map((callout) => (
            <li key={callout.id}>
              <p className="technical-label">{callout.label}</p>
              <p>{callout.description}</p>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section
      id="engineering"
      ref={wrapperRef}
      className="pinned-section dismantle-section"
      style={{ height }}
      aria-label="VIXEN exploded engineering sequence"
    >
      <div className="pinned-stage">
        {siteConfig.frames.dismantle.count > 0 ? (
          <ScrollSequence
            sequence={siteConfig.frames.dismantle}
            wrapperRef={wrapperRef}
            onProgress={onProgress}
          />
        ) : (
          <div className="scroll-sequence is-empty">
            <p className="technical-label">DISMANTLE SEQUENCE UNAVAILABLE</p>
          </div>
        )}

        <div className="dismantle-copy" ref={titleRef}>
          <SectionLabel>03 — PRECISION ENGINEERING</SectionLabel>
          <h2>Look closer.</h2>
        </div>

        <div className="callout-layer">
          {siteConfig.callouts.map((callout, index) => (
            <div
              key={callout.id}
              className={`callout callout--${callout.align}`}
              ref={(node) => {
                calloutRefs.current[index] = node;
              }}
              style={{ opacity: 0 }}
            >
              <span
                className="callout__dot"
                style={{ left: `${callout.x}%`, top: `${callout.y}%` }}
              />
              <svg className="callout__svg" aria-hidden="true">
                <line
                  x1={`${callout.x}%`}
                  y1={`${callout.y}%`}
                  x2={`${callout.labelX}%`}
                  y2={`${callout.labelY}%`}
                />
              </svg>
              <div
                className="callout__label"
                style={{ left: `${callout.labelX}%`, top: `${callout.labelY}%` }}
              >
                <p className="technical-label">{callout.label}</p>
                <p>{callout.description}</p>
              </div>
            </div>
          ))}
        </div>

        <ScrollProgress ref={progressBarRef} />
      </div>
    </section>
  );
}
