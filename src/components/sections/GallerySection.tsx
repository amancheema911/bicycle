"use client";

import Image from "next/image";
import { useState } from "react";
import { TextReveal } from "@/components/animations/TextReveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { siteConfig } from "@/config/site-config";

export function GallerySection() {
  const [active, setActive] = useState(0);
  const items = siteConfig.gallery;

  return (
    <section id="details" className="gallery-section" aria-labelledby="details-heading">
      <div className="gallery-section__intro">
        <SectionLabel>04 — THE DETAILS</SectionLabel>
        <TextReveal
          as="h2"
          lines={["Designed in", "Every Detail."]}
          className="gallery-section__title"
        />
        <span id="details-heading" className="sr-only">
          Designed in Every Detail.
        </span>
      </div>

      <div className="gallery-track" role="list">
        {items.map((item, index) => {
          const expanded = active === index;
          return (
            <article
              key={item.id}
              className={`gallery-item ${expanded ? "is-active" : ""}`}
              role="listitem"
            >
              <button
                type="button"
                className="gallery-item__button"
                aria-expanded={expanded}
                aria-controls={`gallery-panel-${item.id}`}
                data-cursor={expanded ? "CLOSE" : "OPEN"}
                onClick={() => setActive(index)}
                onMouseEnter={() => {
                  if (window.matchMedia("(pointer: fine)").matches) {
                    setActive(index);
                  }
                }}
              >
                <span className="gallery-item__meta">
                  <span className="technical-label">{item.number}</span>
                  <span className="gallery-item__title">{item.title}</span>
                  <span className="gallery-item__desc">{item.description}</span>
                </span>
                <span
                  id={`gallery-panel-${item.id}`}
                  className="gallery-item__media"
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    width={1672}
                    height={941}
                    sizes="(max-width: 767px) 100vw, 70vw"
                    className="gallery-item__image"
                  />
                </span>
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
