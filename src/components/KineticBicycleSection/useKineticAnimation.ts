"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type KineticTargets = {
  stage: HTMLElement;
  poster: HTMLElement;
  heading: HTMLElement;
  lineTop: HTMLElement;
  lineBottom: HTMLElement;
  panelLeft: HTMLElement;
  panelRight: HTMLElement;
};

function queryTargets(root: HTMLElement): KineticTargets | null {
  const stage = root.querySelector<HTMLElement>("[data-kinetic='stage']");
  const poster = root.querySelector<HTMLElement>("[data-kinetic='poster']");
  const heading = root.querySelector<HTMLElement>("[data-kinetic='heading']");
  const lineTop = root.querySelector<HTMLElement>("[data-kinetic='line-top']");
  const lineBottom = root.querySelector<HTMLElement>("[data-kinetic='line-bottom']");
  const panelLeft = root.querySelector<HTMLElement>("[data-kinetic='panel-left']");
  const panelRight = root.querySelector<HTMLElement>("[data-kinetic='panel-right']");

  if (!stage || !poster || !heading || !lineTop || !lineBottom || !panelLeft || !panelRight) {
    return null;
  }

  return { stage, poster, heading, lineTop, lineBottom, panelLeft, panelRight };
}

function measureTextWidth(element: HTMLElement) {
  const previous = element.style.transform;
  element.style.transform = "none";
  const range = document.createRange();
  range.selectNodeContents(element);
  const width = range.getBoundingClientRect().width;
  element.style.transform = previous;
  return width;
}

function fitHeading(heading: HTMLElement, lines: HTMLElement[], maxWidth: number, maxFontSize: number) {
  heading.style.fontSize = "";
  const width = Math.max(...lines.map((line) => measureTextWidth(line)), 1);
  const size = Number.parseFloat(window.getComputedStyle(heading).fontSize);
  const next = Math.min(maxFontSize, size * (maxWidth / width));
  heading.style.fontSize = `${Math.max(28, Math.floor(next))}px`;
}

function setWillChange(targets: KineticTargets, enabled: boolean) {
  const value = enabled ? "transform" : "auto";
  [targets.stage, targets.lineTop, targets.lineBottom, targets.panelLeft, targets.panelRight].forEach((node) => {
    node.style.willChange = value;
  });
}

export function useKineticAnimation(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);
    const targets = queryTargets(root);
    if (!targets) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: "(min-width: 1024px)",
          tablet: "(min-width: 768px) and (max-width: 1023px)",
          mobile: "(max-width: 767px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (media) => {
          const { desktop, tablet, reduceMotion } = media.conditions ?? {};
          const intensity = reduceMotion ? 0 : desktop ? 1 : tablet ? 0.78 : 0.22;

          const fit = () => {
            const mobile = window.innerWidth < 768;
            const tabletView = window.innerWidth < 1024 && !mobile;
            const maxWidth = targets.heading.clientWidth * (mobile ? 0.86 : 0.74);
            fitHeading(
              targets.heading,
              [targets.lineTop, targets.lineBottom],
              maxWidth,
              window.innerHeight * (mobile ? 0.13 : tabletView ? 0.16 : 0.18),
            );
          };
          fit();
          window.addEventListener("resize", fit);
          void document.fonts.ready.then(fit);

          gsap.set([targets.lineTop, targets.lineBottom, targets.panelLeft, targets.panelRight], {
            transformPerspective: 1100,
            transformStyle: "preserve-3d",
          });

          if (reduceMotion || intensity === 0) {
            gsap.set(targets.stage, { opacity: 1, scale: 1 });
            gsap.set(targets.poster, { opacity: 1, y: 0 });
            return () => window.removeEventListener("resize", fit);
          }

          setWillChange(targets, true);
          gsap.killTweensOf([
            targets.stage,
            targets.poster,
            targets.lineTop,
            targets.lineBottom,
            targets.panelLeft,
            targets.panelRight,
          ]);

          const rest = {
            lineTop: {
              rotateZ: -0.6 * intensity,
              rotateX: 0,
              rotateY: 0,
              skewX: -2 * intensity,
              scaleX: 1,
              scaleY: 1,
              x: 0,
              y: 0,
            },
            lineBottom: {
              rotateZ: 0.8 * intensity,
              rotateX: 0,
              rotateY: 0,
              skewX: -3 * intensity,
              scaleX: 1.02,
              scaleY: 1,
              x: 0,
              y: 0,
            },
            panelLeft: {
              rotateY: 12 * intensity,
              rotateZ: -8 * intensity,
              skewX: -4 * intensity,
              skewY: 4 * intensity,
              x: 0,
              y: 0,
              clipPath: "polygon(10% 2%, 100% 0%, 92% 100%, 0% 96%)",
            },
            panelRight: {
              rotateY: -14 * intensity,
              rotateZ: 9 * intensity,
              skewX: 4 * intensity,
              skewY: -3 * intensity,
              x: 0,
              y: 0,
              clipPath: "polygon(8% 0%, 100% 4%, 90% 100%, 0% 94%)",
            },
          };

          const peak = {
            lineTop: {
              rotateZ: 6.2 * intensity,
              rotateX: 11 * intensity,
              rotateY: 12 * intensity,
              skewX: -24 * intensity,
              scaleX: 1.1,
              scaleY: 0.9,
              x: 6 * intensity,
              y: -12 * intensity,
            },
            lineBottom: {
              rotateZ: 8 * intensity,
              rotateX: 13 * intensity,
              rotateY: 14 * intensity,
              skewX: -28 * intensity,
              scaleX: 1.12,
              scaleY: 0.88,
              x: 8 * intensity,
              y: -6 * intensity,
            },
            panelLeft: {
              rotateY: 28 * intensity,
              rotateZ: -20 * intensity,
              skewX: -16 * intensity,
              skewY: 18 * intensity,
              x: -6 * intensity,
              y: 8 * intensity,
              clipPath: "polygon(0% 14%, 86% 0%, 100% 78%, 16% 100%)",
            },
            panelRight: {
              rotateY: -28 * intensity,
              rotateZ: 20 * intensity,
              skewX: -14 * intensity,
              skewY: 12 * intensity,
              x: 6 * intensity,
              y: -8 * intensity,
              clipPath: "polygon(18% 0%, 100% 16%, 76% 100%, 0% 74%)",
            },
          };

          const reverse = {
            lineTop: {
              rotateZ: -7.2 * intensity,
              rotateX: -9 * intensity,
              rotateY: -13 * intensity,
              skewX: 18 * intensity,
              scaleX: 0.94,
              scaleY: 1.08,
              x: -8 * intensity,
              y: 10 * intensity,
            },
            lineBottom: {
              rotateZ: -9 * intensity,
              rotateX: -11 * intensity,
              rotateY: -15 * intensity,
              skewX: 22 * intensity,
              scaleX: 0.92,
              scaleY: 1.1,
              x: -10 * intensity,
              y: 6 * intensity,
            },
            panelLeft: {
              rotateY: -22 * intensity,
              rotateZ: 16 * intensity,
              skewX: 12 * intensity,
              skewY: -14 * intensity,
              x: 8 * intensity,
              y: -6 * intensity,
              clipPath: "polygon(18% 0%, 100% 10%, 80% 100%, 0% 88%)",
            },
            panelRight: {
              rotateY: 24 * intensity,
              rotateZ: -18 * intensity,
              skewX: 14 * intensity,
              skewY: -12 * intensity,
              x: -8 * intensity,
              y: 6 * intensity,
              clipPath: "polygon(0% 18%, 84% 0%, 100% 82%, 14% 100%)",
            },
          };

          gsap.set(targets.lineTop, rest.lineTop);
          gsap.set(targets.lineBottom, rest.lineBottom);
          gsap.set(targets.panelLeft, rest.panelLeft);
          gsap.set(targets.panelRight, rest.panelRight);

          let loop: gsap.core.Timeline | undefined;

          const buildLoop = () => {
            if (loop) return loop;

            gsap.set(targets.lineTop, { opacity: 1, ...rest.lineTop });
            gsap.set(targets.lineBottom, { opacity: 1, ...rest.lineBottom });
            gsap.set(targets.panelLeft, { opacity: 1, scale: 1, ...rest.panelLeft });
            gsap.set(targets.panelRight, { opacity: 1, scale: 1, ...rest.panelRight });

            loop = gsap.timeline({
              repeat: -1,
              paused: true,
              defaults: { ease: "sine.inOut", duration: 0.8 },
            });

            loop
              .to(targets.lineTop, { ...peak.lineTop, duration: 0.76 }, 0)
              .to(targets.lineBottom, { ...peak.lineBottom, duration: 0.76 }, 0.04)
              .to(targets.panelLeft, { ...peak.panelLeft, duration: 0.8 }, 0)
              .to(targets.panelRight, { ...peak.panelRight, duration: 0.76 }, 0.04)
              .to(targets.lineTop, { ...rest.lineTop, duration: 0.76 }, 0.8)
              .to(targets.lineBottom, { ...rest.lineBottom, duration: 0.76 }, 0.84)
              .to(targets.panelLeft, { ...rest.panelLeft, duration: 0.8 }, 0.8)
              .to(targets.panelRight, { ...rest.panelRight, duration: 0.76 }, 0.84)
              .to(targets.lineTop, { ...reverse.lineTop, duration: 0.76 }, 1.6)
              .to(targets.lineBottom, { ...reverse.lineBottom, duration: 0.76 }, 1.64)
              .to(targets.panelLeft, { ...reverse.panelLeft, duration: 0.8 }, 1.6)
              .to(targets.panelRight, { ...reverse.panelRight, duration: 0.76 }, 1.64)
              .to(targets.lineTop, { ...rest.lineTop, duration: 0.76 }, 2.4)
              .to(targets.lineBottom, { ...rest.lineBottom, duration: 0.76 }, 2.44)
              .to(targets.panelLeft, { ...rest.panelLeft, duration: 0.8 }, 2.4)
              .to(targets.panelRight, { ...rest.panelRight, duration: 0.76 }, 2.44);

            return loop;
          };

          const play = () => {
            buildLoop()?.play();
            setWillChange(targets, true);
          };

          const pause = () => {
            loop?.pause();
            setWillChange(targets, false);
          };

          gsap.set(targets.stage, { opacity: 0, scale: 0.96 });
          gsap.set(targets.poster, { y: 36, opacity: 0 });
          gsap.set(targets.lineTop, { opacity: 1, rotateX: 18, y: 28, skewX: -8 });
          gsap.set(targets.lineBottom, { opacity: 1, rotateX: 20, y: 34, skewX: -10 });
          gsap.set(targets.panelLeft, { opacity: 1, scale: 0.86, rotateY: 32, x: -36 });
          gsap.set(targets.panelRight, { opacity: 1, scale: 0.86, rotateY: -32, x: 36 });

          const intro = gsap.timeline({ paused: true });
          intro
            .to(targets.stage, { opacity: 1, scale: 1, duration: 0.45, ease: "sine.out" })
            .to(targets.poster, { y: 0, opacity: 1, duration: 0.55, ease: "sine.out" }, 0.04)
            .to(targets.lineTop, { ...rest.lineTop, duration: 0.75, ease: "sine.out" }, 0.08)
            .to(targets.lineBottom, { ...rest.lineBottom, duration: 0.75, ease: "sine.out" }, 0.14)
            .to(
              targets.panelLeft,
              { scale: 1, ...rest.panelLeft, duration: 0.75, ease: "sine.out" },
              0.16,
            )
            .to(
              targets.panelRight,
              { scale: 1, ...rest.panelRight, duration: 0.75, ease: "sine.out" },
              0.22,
            );

          intro.eventCallback("onComplete", play);

          const inView = () => {
            const rect = root.getBoundingClientRect();
            return rect.top < window.innerHeight * 0.78 && rect.bottom > window.innerHeight * 0.18;
          };

          const reveal = () => {
            gsap.to(targets.stage, { opacity: 1, scale: 1, duration: 0.35 });
            if (!loop) {
              intro.play();
              return;
            }
            play();
          };

          ScrollTrigger.create({
            trigger: root,
            start: "top 78%",
            end: "bottom 18%",
            onEnter: reveal,
            onEnterBack: reveal,
            onLeave: () => {
              intro.pause();
              pause();
              gsap.to(targets.stage, { opacity: 0.28, scale: 0.96, duration: 0.4 });
            },
            onLeaveBack: () => {
              intro.pause();
              pause();
              gsap.to(targets.stage, { opacity: 0.28, scale: 0.96, duration: 0.4 });
            },
            onUpdate: (self) => {
              if (!loop?.isActive()) return;
              gsap.to(targets.stage, {
                rotateX: (self.progress - 0.5) * 3.2 * intensity,
                duration: 0.35,
                overwrite: "auto",
              });
            },
          });

          if (inView()) {
            reveal();
          }

          return () => {
            window.removeEventListener("resize", fit);
            intro.kill();
            loop?.kill();
            pause();
          };
        },
      );
    }, root);

    return () => {
      setWillChange(targets, false);
      ctx.revert();
    };
  }, [rootRef]);
}
