"use client";

import { forwardRef } from "react";
import { siteConfig } from "@/config/site-config";

type ScrollProgressProps = {
  className?: string;
};

export const ScrollProgress = forwardRef<HTMLDivElement, ScrollProgressProps>(
  function ScrollProgress({ className = "" }, ref) {
    return (
      <div
        className={`scroll-progress ${className}`.trim()}
        aria-hidden="true"
        style={{ height: siteConfig.scrollProgress.height }}
      >
        <div
          ref={ref}
          className="scroll-progress__bar"
          style={{ background: "var(--studio)" }}
        />
      </div>
    );
  },
);
