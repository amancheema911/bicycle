"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cycles, type CycleCategory, type CycleProduct } from "@/data/cycles";
import "./product-showroom.css";

const CATEGORIES: CycleCategory[] = ["Trail", "City", "Kids", "Ladies"];
const EXPANDED_SHARE = 0.52;
const HOLD = 0.42;
const TRANSITION = 1;

type CategoryPanel = {
  category: CycleCategory;
  products: CycleProduct[];
  featured: CycleProduct;
};

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function buildPanels(): CategoryPanel[] {
  return CATEGORIES.map((category) => {
    const products = cycles.filter((cycle) => cycle.category === category);
    return {
      category,
      products,
      featured: products[0],
    };
  }).filter((panel) => panel.featured);
}

function panelWidths(rowWidth: number, count: number, gap: number) {
  const usable = Math.max(0, rowWidth - gap * Math.max(0, count - 1));
  const expanded = usable * EXPANDED_SHARE;
  const collapsed = count > 1 ? (usable - expanded) / (count - 1) : usable;
  return { expanded, collapsed };
}

export function ProductShowroom() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const rowRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const activeRef = useRef(0);
  const panels = useMemo(() => buildPanels(), []);

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    const row = rowRef.current;
    if (!section || !pin || !row || panels.length === 0) return;

    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.getAll()
      .filter((trigger) => trigger.trigger === section || trigger.pin === pin)
      .forEach((trigger) => trigger.kill());

    const panelNodes = Array.from(row.querySelectorAll<HTMLElement>("[data-panel]"));
    const navButtons = Array.from(section.querySelectorAll<HTMLButtonElement>("[data-category-tab]"));

    const setActive = (index: number) => {
      activeRef.current = index;
      panelNodes.forEach((panel, panelIndex) => {
        const expanded = panelIndex === index;
        panel.classList.toggle("is-expanded", expanded);
      });
      navButtons.forEach((button, buttonIndex) => {
        const selected = buttonIndex === index;
        button.classList.toggle("is-active", selected);
        button.setAttribute("aria-selected", selected ? "true" : "false");
      });
    };

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: "(min-width: 768px)",
          mobile: "(max-width: 767px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (media) => {
          const { desktop, reduceMotion } = media.conditions ?? {};
          const count = panelNodes.length;
          const gap = desktop ? 12 : 10;

          gsap.set(panelNodes, { clearProps: "width,height,flexBasis,transform" });
          panelNodes.forEach((panel) => {
            gsap.set(panel.querySelectorAll("[data-bike], [data-reveal], [data-collapsed-label], [data-veil]"), {
              clearProps: "all",
            });
          });

          const applyDesktopWidths = (activeIndex: number) => {
            const { expanded, collapsed } = panelWidths(row.clientWidth, count, gap);
            panelNodes.forEach((panel, index) => {
              gsap.set(panel, {
                width: index === activeIndex ? expanded : collapsed,
                flexBasis: index === activeIndex ? expanded : collapsed,
              });
            });
          };

          const setDesktopState = (activeIndex: number, immediateImages: boolean) => {
            panelNodes.forEach((panel, index) => {
              const expanded = index === activeIndex;
              const image = panel.querySelector<HTMLElement>("[data-bike]");
              const copy = panel.querySelectorAll<HTMLElement>("[data-reveal]");
              const label = panel.querySelector<HTMLElement>("[data-collapsed-label]");
              const veil = panel.querySelector<HTMLElement>("[data-veil]");

              gsap.set(copy, { opacity: expanded ? 1 : 0, y: expanded ? 0 : 20 });
              gsap.set(label, { opacity: expanded ? 0 : 1 });
              gsap.set(veil, { opacity: expanded ? 0 : 1 });
              if (image) {
                gsap.set(image, {
                  opacity: expanded ? 1 : 0.72,
                  filter: expanded ? "none" : "saturate(0.42)",
                  scale: 1,
                  x: 0,
                });
              }
              if (!immediateImages && image && expanded) {
                gsap.set(image, { opacity: 0.55, filter: "blur(6px) saturate(1)", scale: 0.96, x: -35 });
              }
            });
            setActive(activeIndex);
          };

          if (!desktop) {
            panelNodes.forEach((panel, index) => {
              const expanded = index === 0;
              gsap.set(panel, { height: expanded ? "auto" : 92, width: "100%", flexBasis: "auto" });
            });
            row.classList.add("is-ready");
            setDesktopState(0, true);
            setActive(0);
            return;
          }

          if (reduceMotion) {
            row.classList.add("is-ready");
            applyDesktopWidths(0);
            setDesktopState(0, true);
            return;
          }

          row.classList.add("is-ready");
          applyDesktopWidths(0);
          setDesktopState(0, true);

          const timeline = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () => `+=${Math.round((count - 1) * window.innerHeight * 0.95 + window.innerHeight * 0.35)}`,
              pin: pin,
              pinSpacing: true,
              scrub: 0.8,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              markers: false,
              onUpdate: (self) => {
                section.style.setProperty("--ride-progress", String(self.progress));
              },
            },
          });

          timelineRef.current = timeline;
          const syncActive = () => {
            const time = timeline.time();
            let nextActive = 0;
            for (let index = 0; index < count; index += 1) {
              const labelTime = timeline.labels[`category-${index}`] ?? 0;
              if (time + 0.001 >= labelTime) nextActive = index;
            }
            if (nextActive !== activeRef.current) setActive(nextActive);
          };
          timeline.eventCallback("onUpdate", syncActive);
          timeline.addLabel("category-0", 0);
          timeline.to({}, { duration: HOLD });

          for (let index = 1; index < count; index += 1) {
            const previous = panelNodes[index - 1];
            const next = panelNodes[index];
            const previousImage = previous.querySelector<HTMLElement>("[data-bike]");
            const nextImage = next.querySelector<HTMLElement>("[data-bike]");
            const previousCopy = previous.querySelectorAll<HTMLElement>("[data-reveal]");
            const nextCopy = next.querySelectorAll<HTMLElement>("[data-reveal]");
            const previousLabel = previous.querySelector<HTMLElement>("[data-collapsed-label]");
            const nextLabel = next.querySelector<HTMLElement>("[data-collapsed-label]");
            const previousVeil = previous.querySelector<HTMLElement>("[data-veil]");
            const nextVeil = next.querySelector<HTMLElement>("[data-veil]");

            timeline.addLabel(`expand-${index}`);

            timeline.to(
              previous,
              {
                width: () => panelWidths(row.clientWidth, count, gap).collapsed,
                flexBasis: () => panelWidths(row.clientWidth, count, gap).collapsed,
                duration: TRANSITION,
              },
              `expand-${index}`,
            );
            timeline.to(
              next,
              {
                width: () => panelWidths(row.clientWidth, count, gap).expanded,
                flexBasis: () => panelWidths(row.clientWidth, count, gap).expanded,
                duration: TRANSITION,
              },
              `expand-${index}`,
            );

            timeline.to(previousCopy, { opacity: 0, y: 16, duration: TRANSITION * 0.45 }, `expand-${index}`);
            timeline.to(previousLabel, { opacity: 1, duration: TRANSITION * 0.4 }, `expand-${index}+=${TRANSITION * 0.45}`);
            timeline.to(previousVeil, { opacity: 1, duration: TRANSITION * 0.55 }, `expand-${index}`);
            if (previousImage) {
              timeline.to(
                previousImage,
                { opacity: 0.72, filter: "saturate(0.42)", scale: 1, x: 0, duration: TRANSITION * 0.7 },
                `expand-${index}`,
              );
            }

            timeline.to(nextLabel, { opacity: 0, duration: TRANSITION * 0.28 }, `expand-${index}`);
            timeline.to(nextVeil, { opacity: 0, duration: TRANSITION * 0.55 }, `expand-${index}`);
            if (nextImage) {
              timeline.fromTo(
                nextImage,
                { opacity: 0.5, filter: "blur(7px) saturate(0.7)", scale: 0.96, x: -35 },
                {
                  opacity: 1,
                  filter: "none",
                  scale: 1,
                  x: 0,
                  duration: TRANSITION,
                  immediateRender: false,
                },
                `expand-${index}`,
              );
            }
            timeline.fromTo(
              nextCopy,
              { opacity: 0, y: 20 },
              { opacity: 1, y: 0, duration: TRANSITION * 0.55, immediateRender: false },
              `expand-${index}+=${TRANSITION * 0.38}`,
            );

            timeline.addLabel(`category-${index}`);
            timeline.to({}, { duration: HOLD });
          }

          const refresh = () => ScrollTrigger.refresh();
          const images = Array.from(section.querySelectorAll("img"));
          images.forEach((image) => {
            if (!image.complete) image.addEventListener("load", refresh, { once: true });
          });
          window.addEventListener("resize", refresh);

          return () => {
            if (timelineRef.current === timeline) timelineRef.current = null;
            images.forEach((image) => image.removeEventListener("load", refresh));
            window.removeEventListener("resize", refresh);
            timeline.scrollTrigger?.kill();
            timeline.kill();
          };
        },
      );
    }, section);

    return () => {
      timelineRef.current = null;
      ctx.revert();
    };
  }, [panels.length]);

  const scrollToCategory = (index: number) => {
    const section = sectionRef.current;
    const timeline = timelineRef.current;
    const trigger = timeline?.scrollTrigger;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 767px)").matches;

    if (mobile || reduceMotion || !timeline || !trigger) {
      const panelNodes = section?.querySelectorAll<HTMLElement>("[data-panel]");
      panelNodes?.forEach((panel, panelIndex) => {
        const expanded = panelIndex === index;
        panel.classList.toggle("is-expanded", expanded);
        const copy = panel.querySelectorAll<HTMLElement>("[data-reveal]");
        const label = panel.querySelector<HTMLElement>("[data-collapsed-label]");
        const veil = panel.querySelector<HTMLElement>("[data-veil]");
        const image = panel.querySelector<HTMLElement>("[data-bike]");
        gsap.to(copy, { opacity: expanded ? 1 : 0, y: expanded ? 0 : 12, duration: reduceMotion ? 0 : 0.35 });
        gsap.to(label, { opacity: expanded ? 0 : 1, duration: reduceMotion ? 0 : 0.25 });
        gsap.to(veil, { opacity: expanded ? 0 : 1, duration: reduceMotion ? 0 : 0.3 });
        if (image) {
          gsap.to(image, {
            opacity: expanded ? 1 : 0.78,
            filter: expanded ? "none" : "saturate(0.5)",
            duration: reduceMotion ? 0 : 0.35,
          });
        }
        if (mobile) {
          gsap.to(panel, { height: expanded ? "auto" : 92, duration: reduceMotion ? 0 : 0.45, ease: "power2.out" });
        } else {
          const row = rowRef.current;
          if (!row) return;
          const { expanded: expandedWidth, collapsed } = panelWidths(row.clientWidth, panels.length, 12);
          gsap.to(panel, {
            width: expanded ? expandedWidth : collapsed,
            flexBasis: expanded ? expandedWidth : collapsed,
            duration: reduceMotion ? 0 : 0.45,
          });
        }
      });
      section?.querySelectorAll<HTMLButtonElement>("[data-category-tab]").forEach((button, buttonIndex) => {
        const selected = buttonIndex === index;
        button.classList.toggle("is-active", selected);
        button.setAttribute("aria-selected", selected ? "true" : "false");
      });
      activeRef.current = index;
      if (mobile) {
        const panel = section?.querySelectorAll<HTMLElement>("[data-panel]")[index];
        panel?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
      }
      return;
    }

    const label = `category-${index}`;
    const time = timeline.labels[label] ?? 0;
    const progress = timeline.duration() ? time / timeline.duration() : 0;
    const y = trigger.start + (trigger.end - trigger.start) * progress;
    window.scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const exploreCategory = (index: number) => {
    if (index >= panels.length - 1) {
      const next = document.getElementById("kinetic") ?? document.querySelector("footer");
      if (!next) return;
      const y = next.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: y, behavior: "smooth" });
      return;
    }
    scrollToCategory(index + 1);
  };

  return (
    <section ref={sectionRef} id="products" className="ride-accordion bg-[var(--black)]" aria-labelledby="products-heading">
      <div ref={pinRef} className="ride-accordion__pin">
        <div className="ride-accordion__inner">
          <div className="ride-accordion__top">
            <h2 id="products-heading" className="ride-accordion__heading">
              Find your next ride
            </h2>
            <div className="ride-accordion__filters" role="tablist" aria-label="Ride categories">
              {panels.map((panel, index) => (
                <button
                  key={panel.category}
                  type="button"
                  role="tab"
                  data-category-tab
                  aria-selected={index === 0}
                  className="ride-accordion__filter"
                  onClick={() => scrollToCategory(index)}
                >
                  {panel.category}
                </button>
              ))}
            </div>
          </div>

          <div ref={rowRef} className="ride-accordion__row">
            {panels.map((panel, index) => (
              <article
                key={panel.category}
                data-panel
                className="ride-accordion__panel"
              >
                <button
                  type="button"
                  className="ride-accordion__hit"
                  aria-label={`Show ${panel.category} rides`}
                  onClick={() => scrollToCategory(index)}
                />
                <div className="ride-accordion__panel-inner">                  
                  <p className="ride-accordion__collapsed" data-collapsed-label>
                    {panel.category}
                  </p>

                  <div className="ride-accordion__copy">
                    <p className="ride-accordion__count" data-reveal>
                      {pad(panel.products.length)} {panel.category} bikes
                    </p>
                    <h3 className="ride-accordion__name" data-reveal>
                      {panel.category}
                    </h3>
                    <p className="ride-accordion__finish" data-reveal>
                      {panel.featured.name} · {panel.featured.finish}
                    </p>
                  </div>

                  <div className="ride-accordion__media">
                    {/* <span className="ride-accordion__shadow" aria-hidden="true" /> */}
                    <div className="ride-accordion__bike" data-bike>
                      <Image
                        src={panel.featured.src}
                        alt={panel.featured.alt}
                        width={5000}
                        height={5000}
                        sizes="(max-width: 767px) 88vw, 52vw"
                        preload={index === 0}
                        className="ride-accordion__image"
                      />
                    </div>
                  </div>

                  <div className="ride-accordion__details">
                    <p className="ride-accordion__summary" data-reveal>
                      {panel.featured.summary}
                    </p>
                    <ul className="ride-accordion__specs" data-reveal>
                      {panel.featured.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <button
                      className="ride-accordion__cta"
                      data-reveal
                      type="button"
                      onClick={() => exploreCategory(index)}
                    >
                      Explore {panel.category}
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className="ride-accordion__progress" aria-hidden="true">
          <span />
        </div>
      </div>
    </section>
  );
}
