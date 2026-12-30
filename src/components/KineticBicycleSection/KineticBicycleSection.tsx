"use client";

import { useRef } from "react";
import { BicycleImagePanel } from "./BicycleImagePanel";
import { KineticTypography } from "./KineticTypography";
import { useKineticAnimation } from "./useKineticAnimation";
import "./kinetic-bicycle.css";

const COPY = {
  top: "BUILT FOR THE",
  bottom: "NEXT RIDE",
  brand: "VIXEN",
  line: "Engineered for Your Next Adventure.",
  cta: "Explore Collection",
  ctaHref: "#products",
  frameSrc: "/images/bicycle-frame.webp",
  frameAlt: "Close-up of the VIXEN bicycle frame, drivetrain, and front wheel",
  actionSrc: "/images/bicycle-action.webp",
  actionAlt: "Complete VIXEN mountain bicycle in a dark studio",
};

export function KineticBicycleSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  useKineticAnimation(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="kinetic"
      className="kinetic-section"
      aria-labelledby="kinetic-heading"
    >
      <div className="kinetic-stage" data-kinetic="stage">
        <div className="kinetic-poster" data-kinetic="poster">
          <BicycleImagePanel src={COPY.frameSrc} alt={COPY.frameAlt} side="left" />
          <KineticTypography top={COPY.top} bottom={COPY.bottom} />
          <BicycleImagePanel src={COPY.actionSrc} alt={COPY.actionAlt} side="right" />
        </div>
      </div>
    </section>
  );
}
