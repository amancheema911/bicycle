"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site-config";

const SECTION_IDS = siteConfig.nav.map((item) => item.href.replace("#", ""));

export function Navbar() {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeHref, setActiveHref] = useState(siteConfig.nav[0]?.href ?? "#bicycle");

  useEffect(() => {
    let lastY = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      setScrolled(y > 18);
      if (open) {
        setHidden(false);
      } else if (y < 24) {
        setHidden(false);
      } else if (delta > 6) {
        setHidden(true);
      } else if (delta < -6) {
        setHidden(false);
      }
      lastY = y;
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  useEffect(() => {
    const updateActive = () => {
      const marker = window.scrollY + window.innerHeight * 0.38;
      let current = SECTION_IDS[0] ?? "bicycle";
      for (const id of SECTION_IDS) {
        const section = document.getElementById(id);
        if (section && section.offsetTop <= marker) {
          current = id;
        }
      }
      setActiveHref(`#${current}`);
    };

    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive);
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("nav-open", open);
    return () => document.body.classList.remove("nav-open");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <header
      className={`navbar ${hidden ? "is-hidden" : ""} ${scrolled ? "is-scrolled" : ""} ${open ? "is-open" : ""}`}
    >
      <div className="navbar__bar">
        <a
          href="#bicycle"
          className="navbar__brand"
          data-cursor="VIEW"
          aria-label="VIXEN home"
          onClick={closeMenu}
        >
          <Image
            src="/assets/images/Vixen.png"
            alt="VIXEN"
            width={390}
            height={76}
            className="navbar__logo"
            priority
          />
        </a>

        <nav className="navbar__desktop" aria-label="Primary">
          {siteConfig.nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`navbar__link ${activeHref === item.href ? "is-active" : ""}`}
              data-cursor={item.cursor}
              aria-current={activeHref === item.href ? "true" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="navbar__actions">
          {/* TODO: replace href="#" with the WhatsApp link */}
          <a href="#" className="navbar__cta" data-cursor="VIEW">
            Message for price
          </a>
          <button
            type="button"
            className="navbar__toggle"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            data-cursor={open ? "CLOSE" : "MENU"}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="navbar__toggle-line" />
            <span className="navbar__toggle-line" />
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav"
        className={`navbar__mobile ${open ? "is-open" : ""}`}
        aria-label="Mobile"
        hidden={!open}
      >
        {siteConfig.nav.map((item, index) => (
          <a
            key={item.href}
            href={item.href}
            className={`navbar__mobile-link ${activeHref === item.href ? "is-active" : ""}`}
            onClick={closeMenu}
          >
            <span className="navbar__mobile-index">
              {String(index + 1).padStart(2, "0")}
            </span>
            {item.label}
          </a>
        ))}
        {/* TODO: replace href="#" with the WhatsApp link */}
        <a href="#" className="navbar__cta navbar__cta--mobile" onClick={closeMenu}>
          Message for price
        </a>
      </nav>
    </header>
  );
}
