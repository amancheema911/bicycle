"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { siteConfig } from "@/config/site-config";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type TextRevealProps = {
  lines: string[];
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  delayMs?: number;
};

export function TextReveal({
  lines,
  as: Tag = "h2",
  className = "",
  delayMs = 0,
}: TextRevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();
  const shown = visible || reduced;

  useEffect(() => {
    const node = ref.current;
    if (!node || reduced) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <Tag
      ref={ref as never}
      className={`text-reveal ${shown ? "is-visible" : ""} ${className}`.trim()}
    >
      {lines.map((line, index) => (
        <span className="text-reveal__mask" key={`${line}-${index}`}>
          <span
            className="text-reveal__line"
            style={{
              transitionDelay: reduced
                ? "0ms"
                : `${delayMs + index * siteConfig.textReveal.staggerMs}ms`,
            }}
          >
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}

type WordRevealProps = {
  text: string;
  className?: string;
};

export function WordReveal({ text, className = "" }: WordRevealProps) {
  const ref = useRef<HTMLParagraphElement | null>(null);
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();
  const shown = visible || reduced;
  const words = text.split(" ");

  useEffect(() => {
    const node = ref.current;
    if (!node || reduced) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <p
      ref={ref}
      className={`word-reveal ${shown ? "is-visible" : ""} ${className}`.trim()}
    >
      {words.map((word, index) => (
        <span
          className="word-reveal__word"
          key={`${word}-${index}`}
          style={{
            transitionDelay: reduced ? "0ms" : `${index * 70}ms`,
          }}
        >
          {word}
          {index < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </p>
  );
}

export function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();
  const shown = visible || reduced;

  useEffect(() => {
    const node = ref.current;
    if (!node || reduced) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <div
      ref={ref}
      className={`reveal ${shown ? "is-visible" : ""} ${className}`.trim()}
    >
      {children}
    </div>
  );
}
