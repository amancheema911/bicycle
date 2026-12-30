"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { CustomCursor } from "@/components/animations/CustomCursor";
import { FilmGrain } from "@/components/animations/FilmGrain";
import { Preloader } from "@/components/animations/Preloader";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

type SiteChromeProps = {
  children: ReactNode;
};

export function SiteChrome({ children }: SiteChromeProps) {
  const [ready, setReady] = useState(false);
  const [docked, setDocked] = useState(false);
  const onReveal = useCallback(() => setReady(true), []);
  const onReady = useCallback(() => setDocked(true), []);

  useEffect(() => {
    document.body.classList.toggle("is-loading", !docked);
    document.body.classList.toggle("is-intro", ready && !docked);
    return () => {
      document.body.classList.remove("is-loading");
      document.body.classList.remove("is-intro");
    };
  }, [docked, ready]);

  return (
    <>
      <Preloader onReveal={onReveal} onReady={onReady} />
      <CustomCursor />
      <FilmGrain />
      <Navbar />
      <main className={`site-shell ${ready ? "is-ready" : ""}`}>{children}</main>
      <Footer />
    </>
  );
}
