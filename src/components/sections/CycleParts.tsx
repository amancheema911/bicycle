"use client";

import { useEffect, useRef } from "react";
import { cycleParts, partById } from "@/data/cycle-parts";
import "./cycle-parts.css";

type AccSpec = [string, number, number, number, number];

type RingPart = {
  id: string;
  sc: number;
  name: string;
  type: string;
  year: number;
  f: string;
  price: number;
  col: number;
  desc: string;
  chips: string[];
  specs: [string, string][];
  cond: string[];
  shots: string[];
  acc: AccSpec[];
};

const ACC_LAYOUT: Array<[number, number, number, number]> = [
  [-0.66, -0.12, -22, 0.2],
  [0.66, 0.2, 0, 0.2],
  [-0.52, 0.44, 24, 0.22],
  [0.6, -0.4, 0, 0.24],
];

const FAMILY_PRICE: Record<string, number> = {
  Hubs: 1890,
  Drivetrain: 1680,
  Braking: 740,
  Contact: 980,
  Accessories: 420,
  Chassis: 860,
};

function partFamily(id: string): string {
  if (id.includes("hub")) return "Hubs";
  if (id.includes("crank") || id.includes("freewheel") || id === "chain" || id === "bottom-bracket") return "Drivetrain";
  if (id.includes("brake") || id.includes("disc") || id === "cables" || id.includes("pouch")) return "Braking";
  if (id.includes("saddle") || id.includes("pedal")) return "Contact";
  if (id.includes("bottle")) return "Accessories";
  return "Chassis";
}

const RING_PARTS: RingPart[] = cycleParts.map((part, index) => {
  const type = partFamily(part.id);
  const count = cycleParts.length;
  const shots = [1, 2, 3].map((offset) => cycleParts[(index + offset) % count].id);
  const acc = ACC_LAYOUT.map((layout, accIndex) => {
    const neighbor = cycleParts[(index + accIndex + 1) % count];
    return [neighbor.id, layout[0], layout[1], layout[2], layout[3]] as AccSpec;
  });

  return {
    id: part.id,
    sc: 1 + (index % 4) * 0.05,
    name: part.name,
    type,
    year: 2026,
    f: type.slice(0, 4).toUpperCase(),
    price: (FAMILY_PRICE[type] ?? 890) + (index % 5) * 40,
    col: index % 3,
    desc: part.alt,
    chips: [type, "VIXEN", "Studio"],
    specs: [
      ["Family", type],
      ["Part", part.name],
      ["Archive", part.file],
      ["Series", "VIXEN studio"],
      ["Use", "Studio fit"],
      ["Year", "2026"],
    ],
    cond: ["Studio inspected", "Archive photo", "Ready to fit"],
    shots,
    acc,
  };
});

function readThemeColor(name: "--black" | "--white" | "--studio", fallback: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

function themeRgba(name: "--black" | "--white" | "--studio", alpha: number, fallback: string) {
  const hex = readThemeColor(name, fallback).replace("#", "");
  const full = hex.length === 3 ? hex.split("").map((part) => `${part}${part}`).join("") : hex;
  const value = Number.parseInt(full, 16);
  if (Number.isNaN(value)) return fallback;
  return `rgba(${(value >> 16) & 255},${(value >> 8) & 255},${value & 255},${alpha})`;
}

const inr = (value: number) => `₹${value.toLocaleString("en-IN")}`;
const pad = (value: number) => String(value).padStart(2, "0");
const FIRST_PART = RING_PARTS[0] ?? {
  id: "",
  sc: 1,
  name: "Cycle part",
  type: "Chassis",
  year: 2026,
  f: "PART",
  price: 0,
  col: 0,
  desc: "",
  chips: [],
  specs: [],
  cond: [],
  shots: [],
  acc: [],
};

export function CycleParts() {
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const $ = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector);
    const $$ = <T extends Element = HTMLElement>(selector: string) => [...root.querySelectorAll<T>(selector)];

    const hero = $("#cp-hero");
    const stick = $("#cp-stick");
    const items = $("#cp-items");
    const discC = $<HTMLCanvasElement>("#cp-discC");
    const ringC = $<HTMLCanvasElement>("#cp-ringC");
    const dots = $("#cp-dots");
    const title = $("#cp-title");

    if (!hero || !stick || !items || !discC || !ringC || !title || !RING_PARTS.length) {
      return;
    }

    type LiveAcc = AccSpec & { el: HTMLElement; s: number; v: number; seed: number };
    type LivePart = RingPart & {
      el: HTMLElement;
      camImg: HTMLImageElement;
      i: number;
      vis?: boolean;
      bq?: number;
      op?: string;
      kp?: number;
      accLive: LiveAcc[];
    };

    const parts: LivePart[] = RING_PARTS.map((part, index) => ({
      ...part,
      el: document.createElement("div"),
      camImg: document.createElement("img"),
      i: index,
      accLive: [],
    }));

    const N = parts.length;
    let HT = 0;
    let W = 0;
    let H = 0;
    let R = 0;
    let CX = 0;
    let CY = 0;
    let RI = 0;
    let IW = 0;
    let IH = 0;
    let DELTA = 0;
    let SEG = 0;
    let DPR = 1;
    let dctx: CanvasRenderingContext2D | null = null;
    let rctx: CanvasRenderingContext2D | null = null;
    let ringRot: number | null = null;
    let RING_CH: { chars: [string, number][]; len: number; rad: number; font: string } | null = null;
    let SCALE_CH: { chars: [string, number][]; len: number; rad: number; font: string } | null = null;
    let pos = 0;
    let posS = 0;
    let prevS = 0;
    let vel = 0;
    let tween: { from: number; to: number; t0: number; dur: number } | null = null;
    let drag: {
      x: number;
      y: number;
      p: number;
      lx: number;
      lt: number;
      v: number;
      moved: boolean;
      target: EventTarget | null;
    } | null = null;
    let lastScroll = 0;
    let active = -1;
    let hov = false;
    let touched = false;
    let wAcc = 0;
    let wT = 0;
    let wLock = 0;
    let swapTok = 0;
    let mx = -999;
    let my = -999;
    let last = performance.now();
    let raf = 0;
    let dI = 0;
    let kit = 0;
    let warr = false;
    let shown = 0;
    let toastTimer = 0;
    let drawerLockIndex = 0;
    let drawerLockY = 0;
    const cart: { i: number; kit: number; warr: boolean; price: number }[] = [];
    const cleanups: Array<() => void> = [];

    const on = <K extends keyof WindowEventMap>(
      target: Window | HTMLElement | Document,
      type: K | string,
      handler: EventListenerOrEventListenerObject,
      options?: AddEventListenerOptions,
    ) => {
      target.addEventListener(type, handler, options);
      cleanups.push(() => target.removeEventListener(type, handler, options));
    };

    const scrollY = () => window.scrollY;
    const scrollToY = (y: number) => {
      window.scrollTo(0, y);
    };

    const sizeCanvases = () => {
      DPR = Math.min(1.5, window.devicePixelRatio || 1);
      [discC, ringC].forEach((canvas) => {
        canvas.width = Math.round(W * DPR);
        canvas.height = Math.round(H * DPR);
      });
      dctx = discC.getContext("2d");
      rctx = ringC.getContext("2d");
      dctx?.setTransform(DPR, 0, 0, DPR, 0, 0);
      rctx?.setTransform(DPR, 0, 0, DPR, 0, 0);
      RING_CH = null;
    };

    const drawDisc = () => {
      if (!dctx) return;
      const c = dctx;
      c.clearRect(0, 0, W, H);

      const floor = c.createLinearGradient(0, 0, 0, H);
      const black = readThemeColor("--black", "#000");
      floor.addColorStop(0, black);
      floor.addColorStop(0.42, black);
      floor.addColorStop(1, black);
      c.fillStyle = floor;
      c.fillRect(0, 0, W, H);

      c.save();
      c.strokeStyle = themeRgba("--white", 0.028, "#fff");
      c.lineWidth = 1;
      for (let x = -H; x < W + H; x += 52) {
        c.beginPath();
        c.moveTo(x, H);
        c.lineTo(x + H * 0.32, H * 0.58);
        c.stroke();
      }
      c.restore();

      const tireOuter = R;
      const tireInner = R - Math.max(24, R * 0.03);
      const rimOuter = tireInner - 3;
      const rimInner = rimOuter - Math.max(11, R * 0.013);
      const hubR = Math.max(28, R * 0.048);
      const spokeCount = 32;

      const glow = c.createRadialGradient(CX, CY - R * 0.7, 16, CX, CY - R * 0.52, R * 0.72);
      glow.addColorStop(0, themeRgba("--studio", 0.18, "#c8f31d"));
      glow.addColorStop(1, themeRgba("--studio", 0, "#c8f31d"));
      c.fillStyle = glow;
      c.beginPath();
      c.arc(CX, CY, R + 48, 0, Math.PI * 2);
      c.fill();

      c.save();
      c.lineWidth = 1.35;
      for (let i = 0; i < spokeCount; i++) {
        const angle = (i / spokeCount) * Math.PI * 2 - Math.PI / 2;
        const cross = i % 2 === 0 ? 0.018 : -0.018;
        c.strokeStyle = i % 4 === 0 ? themeRgba("--studio", 0.34, "#c8f31d") : themeRgba("--white", 0.28, "#fff");
        c.beginPath();
        c.moveTo(CX + Math.cos(angle) * hubR, CY + Math.sin(angle) * hubR);
        c.lineTo(CX + Math.cos(angle + cross) * rimInner, CY + Math.sin(angle + cross) * rimInner);
        c.stroke();
      }
      c.restore();

      c.beginPath();
      c.arc(CX, CY, tireOuter, 0, Math.PI * 2);
      c.arc(CX, CY, tireInner, 0, Math.PI * 2, true);
      const tire = c.createRadialGradient(CX, CY, tireInner, CX, CY, tireOuter);
      tire.addColorStop(0, "#1b1e24");
      tire.addColorStop(0.55, "#111318");
      tire.addColorStop(1, "#090a0d");
      c.fillStyle = tire;
      c.fill();

      c.save();
      c.strokeStyle = themeRgba("--white", 0.16, "#fff");
      c.lineWidth = 2.4;
      for (let i = 0; i < 84; i++) {
        const angle = (i / 84) * Math.PI * 2;
        const co = Math.cos(angle);
        const si = Math.sin(angle);
        c.beginPath();
        c.moveTo(CX + co * (tireOuter - 3), CY + si * (tireOuter - 3));
        c.lineTo(CX + co * (tireOuter - 12), CY + si * (tireOuter - 12));
        c.stroke();
      }
      c.restore();

      c.beginPath();
      c.arc(CX, CY, rimOuter, 0, Math.PI * 2);
      c.arc(CX, CY, rimInner, 0, Math.PI * 2, true);
      c.fillStyle = "#1c2027";
      c.fill();
      c.strokeStyle = themeRgba("--studio", 0.38, "#c8f31d");
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(CX, CY, rimOuter, Math.PI, Math.PI * 2);
      c.stroke();
      c.strokeStyle = themeRgba("--white", 0.2, "#fff");
      c.lineWidth = 1;
      c.beginPath();
      c.arc(CX, CY, rimInner, Math.PI, Math.PI * 2);
      c.stroke();

      const hub = c.createRadialGradient(CX - hubR * 0.2, CY - hubR * 0.2, 3, CX, CY, hubR);
      hub.addColorStop(0, "#323843");
      hub.addColorStop(1, "#12151a");
      c.fillStyle = hub;
      c.beginPath();
      c.arc(CX, CY, hubR, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = themeRgba("--studio", 0.45, "#c8f31d");
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(CX, CY, hubR, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.arc(CX, CY, hubR * 0.36, 0, Math.PI * 2);
      c.stroke();

      const highlight = c.createLinearGradient(CX, CY - R, CX, CY - R + H * 0.42);
      highlight.addColorStop(0, themeRgba("--white", 0.1, "#fff"));
      highlight.addColorStop(1, themeRgba("--white", 0, "#fff"));
      c.strokeStyle = highlight;
      c.lineWidth = 9;
      c.beginPath();
      c.arc(CX, CY, R - 9, Math.PI * 1.08, Math.PI * 1.92);
      c.stroke();
    };

    const prepText = () => {
      if (!rctx) return;
      const fs = Math.max(13, W * 0.0125);
      const mk = (str: string, font: string, rad: number, sp: number) => {
        rctx!.font = font;
        const out: [string, number][] = [];
        let acc = 0;
        for (const ch of str) {
          const w = rctx!.measureText(ch).width + sp;
          out.push([ch, acc + w / 2]);
          acc += w;
        }
        return { chars: out, len: acc, rad, font };
      };
      const unit = "VIXEN · CYCLE PARTS · STUDIO ARCHIVE · SERVICED BY HAND · ";
      RING_CH = mk(unit, `600 ${fs}px "Bebas Neue"`, R - 58, fs * 0.42);
      SCALE_CH = mk("700C   ·   32H   ·   11 SPEED   ·   DISC   ·   CHAIN   ·   HUB   ·   RIM   ·   ", `500 ${fs * 0.8}px "Bebas Neue"`, R - 96, fs * 0.5);
    };

    const drawRing = (rot: number) => {
      if (!rctx) return;
      if (!RING_CH) prepText();
      if (!RING_CH || !SCALE_CH) return;
      const c = rctx;
      c.clearRect(0, 0, W, H);
      const half = Math.min(Math.PI / 2, Math.asin(Math.min(1, (Math.max(CX, W - CX) + 60) / R)) + 0.04);
      const a0 = -Math.PI / 2 - half;
      const a1 = -Math.PI / 2 + half;
      c.strokeStyle = "#2c3138";
      c.lineWidth = 2.4;
      c.beginPath();
      const kst = 5.4 / R;
      const k0 = Math.ceil((a0 - rot) / kst);
      for (let k = k0; k * kst + rot < a1; k++) {
        const t = k * kst + rot;
        const co = Math.cos(t);
        const si = Math.sin(t);
        c.moveTo(CX + co * (R + 1), CY + si * (R + 1));
        c.lineTo(CX + co * (R - 16), CY + si * (R - 16));
      }
      c.stroke();
      c.lineWidth = 1.15;
      c.beginPath();
      const tst = Math.PI / 90;
      const t0 = Math.ceil((a0 - rot) / tst);
      for (let k = t0; k * tst + rot < a1; k++) {
        const t = k * tst + rot;
        const co = Math.cos(t);
        const si = Math.sin(t);
        const major = (((k % 4) + 4) % 4) === 0;
        c.strokeStyle = major ? themeRgba("--studio", 0.42, "#c8f31d") : themeRgba("--white", 0.18, "#fff");
        c.moveTo(CX + co * (R - 20), CY + si * (R - 20));
        c.lineTo(CX + co * (R - (major ? 38 : 30)), CY + si * (R - (major ? 38 : 30)));
        c.stroke();
        c.beginPath();
      }
      const txt = (T: NonNullable<typeof RING_CH>, fill: string) => {
        c.font = T.font;
        c.fillStyle = fill;
        c.textAlign = "center";
        c.textBaseline = "middle";
        const per = T.len / T.rad;
        const n0 = Math.floor((a0 - rot) / per) - 1;
        const n1 = Math.ceil((a1 - rot) / per) + 1;
        for (let n = n0; n <= n1; n++) {
          for (const [ch, off] of T.chars) {
            const t = rot + n * per + off / T.rad;
            if (t < a0 || t > a1 || ch === " ") continue;
            c.save();
            c.translate(CX + Math.cos(t) * T.rad, CY + Math.sin(t) * T.rad);
            c.rotate(t + Math.PI / 2);
            c.fillText(ch, 0, 0);
            c.restore();
          }
        }
      };
      txt(RING_CH, themeRgba("--white", 0.24, "#fff"));
      txt(SCALE_CH, themeRgba("--studio", 0.34, "#c8f31d"));
    };

    const geom = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      const mobile = W < 860;
      if (mobile) {
        R = W * 1.5;
        CX = W * 0.5;
        CY = H * 0.5 + R;
        IW = W * 0.74;
        RI = R - H * 0.2;
        DELTA = (W * 0.92) / RI;
      } else {
        R = W * 1.45;
        CX = W * 0.6;
        CY = H * 0.29 + R;
        IW = W * 0.31;
        RI = R - H * 0.27;
        DELTA = (W * 0.47) / RI;
      }
      IH = IW * 0.672;
      SEG = H * 0.8;
      hero.style.height = `${H + (N - 1) * SEG}px`;
      sizeCanvases();
      drawDisc();
      ringRot = null;
      const mark = $("#cp-mark");
      const hint = $("#cp-hint");
      if (mark) {
        mark.style.left = `${CX}px`;
        mark.style.top = `${CY - R - 36}px`;
      }
      if (hint) {
        hint.style.left = `${CX}px`;
        hint.style.top = `${H - 48}px`;
      }
      parts.forEach((part) => {
        part.el.style.width = `${IW}px`;
        part.el.style.height = `${IH}px`;
        part.accLive.forEach((acc) => {
          acc.el.style.width = `${IW * acc[4]}px`;
        });
      });
    };

    const heroTop = () => {
      HT = hero.getBoundingClientRect().top + window.scrollY;
      return HT;
    };
    const scrollPos = () => Math.max(0, Math.min(N - 1, (scrollY() - heroTop()) / SEG));
    const goTo = (index: number, dur?: number) => {
      const i = Math.max(0, Math.min(N - 1, index));
      const from = scrollY();
      const to = heroTop() + i * SEG;
      if (Math.abs(to - from) < 1) return;
      tween = { from, to, t0: performance.now(), dur: dur || Math.min(1100, 420 + (Math.abs(to - from) / SEG) * 260) };
    };

    const scramble = (el: HTMLElement, to: string) => {
      const ch = "0123456789HDISC700C";
      let n = 0;
      const iv = window.setInterval(() => {
        n += 1;
        el.textContent = n > 7 ? to : to.split("").map((c) => (c === " " ? c : ch[Math.floor(Math.random() * ch.length)])).join("");
        if (n > 7) window.clearInterval(iv);
      }, 40);
    };

    const setActive = (index: number, instant?: boolean) => {
      if (index === active && !instant) return;
      const part = parts[index];
      if (!part) return;
      const first = active < 0;
      active = index;
      const tok = ++swapTok;
      $$("#cp-dots button").forEach((button, k) => button.classList.toggle("on", k === index));
      const iNow = $("#cp-iNow");
      const iBar = $("#cp-iBar");
      const fread = $("#cp-fread");
      if (iNow) iNow.textContent = pad(index + 1);
      if (iBar) iBar.style.width = `${((index + 1) / N) * 100}%`;
      if (fread) scramble(fread, part.f);
      const fill = () => {
        title.innerHTML = `<span class="ln"><span>${part.name.toUpperCase()}</span></span>`;
        const sub = $("#cp-sub");
        const desc = $("#cp-desc");
        const chips = $("#cp-chips");
        const price = $("#cp-price");
        if (sub) sub.textContent = `${part.type} · ${part.year}`;
        if (desc) desc.textContent = part.desc;
        if (chips) chips.innerHTML = part.chips.map((chip) => `<span class="chip">${chip}</span>`).join("");
        if (price) price.textContent = inr(part.price);
      };
      if (first || instant) {
        fill();
        return;
      }
      title.classList.add("out");
      ["#cp-desc", "#cp-chips", "#cp-buy", "#cp-sub"].forEach((selector) => $(selector)?.classList.add("swap"));
      window.setTimeout(() => {
        if (tok !== swapTok) return;
        fill();
        title.classList.remove("out");
        title.classList.add("pre");
        void title.offsetWidth;
        title.classList.remove("pre");
        ["#cp-sub", "#cp-desc", "#cp-chips", "#cp-buy"].forEach((selector, k) => {
          window.setTimeout(() => {
            if (tok === swapTok) $(selector)?.classList.remove("swap");
          }, 80 + k * 70);
        });
      }, 300);
    };

    const toast = (part: LivePart | null, text: string) => {
      const toastEl = $("#cp-toast");
      const img = $<HTMLImageElement>("#cp-tImg");
      const label = $("#cp-tTxt");
      if (!toastEl || !img || !label) return;
      img.style.display = part ? "" : "none";
      if (part) img.src = partById(part.id).src;
      label.textContent = text;
      toastEl.classList.add("on");
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toastEl.classList.remove("on"), 2600);
    };

    const drawerOpen = () => root.classList.contains("drawer");

    const pinDrawerPart = () => {
      if (!drawerOpen()) return;
      if (Math.abs(scrollY() - drawerLockY) > 1) scrollToY(drawerLockY);
    };

    const closeDrawer = () => {
      const wasOpen = drawerOpen();
      root.classList.remove("drawer");
      if (wasOpen && hero.isConnected) {
        tween = null;
        scrollToY(drawerLockY);
        pos = drawerLockIndex;
        posS = drawerLockIndex;
        setActive(drawerLockIndex, true);
      }
      document.body.classList.remove("parts-drawer-open");
    };

    const curPrice = () => {
      const part = parts[dI];
      return part.price + (kit ? part.kp ?? 0 : 0) + (warr ? 390 : 0);
    };

    const upd = (now?: boolean) => {
      const to = curPrice();
      const priceEl = $("#cp-dPrice");
      if (!priceEl) return;
      if (now) {
        shown = to;
        priceEl.textContent = inr(to);
        return;
      }
      const from = shown;
      const t0 = performance.now();
      shown = to;
      const step = () => {
        const k = Math.min(1, (performance.now() - t0) / 450);
        const value = Math.round(from + (to - from) * (1 - (1 - k) ** 3));
        priceEl.textContent = inr(value);
        if (k < 1) requestAnimationFrame(step);
      };
      step();
    };

    const openDrawer = (index: number) => {
      dI = index;
      kit = 0;
      warr = false;
      const part = parts[index];
      const dIdx = $("#cp-dIdx");
      const dTitle = $("#cp-dTitle");
      const dDesc = $("#cp-dDesc");
      const dCam = $<HTMLImageElement>("#cp-dCam");
      const dSpecs = $("#cp-dSpecs");
      const dCond = $("#cp-dCond");
      const dKit = $("#cp-dKit");
      const dAdd = $("#cp-dAdd");
      const dShots = $("#cp-dShots");
      const dBuy = $("#cp-dBuy");
      const dScroll = $("#cp-dScroll");
      if (!dIdx || !dTitle || !dDesc || !dCam || !dSpecs || !dCond || !dKit || !dAdd || !dShots || !dBuy || !dScroll) return;
      dIdx.textContent = `${pad(index + 1)} / ${pad(N)} · ${part.type}`;
      dTitle.textContent = part.name;
      dDesc.textContent = part.desc;
      dCam.src = partById(part.id).src;
      dCam.alt = partById(part.id).alt;
      dCam.style.transform = `scale(${part.sc})`;
      dSpecs.innerHTML = part.specs.map((spec) => `<div><span>${spec[0]}</span><b>${spec[1]}</b></div>`).join("");
      dCond.innerHTML = part.cond
        .map(
          (item) =>
            `<span class="chip"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 6.5 5 9l5-6"/></svg>${item}</span>`,
        )
        .join("");
      const kp = Math.round((part.price * 0.07) / 5) * 5 + 120;
      part.kp = kp;
      dKit.innerHTML = `<button class="opt on" data-k="0"><b>Part only</b><span>Inspected, ready to fit</span></button><button class="opt" data-k="1"><b>Fit kit</b><span>+ hardware and cable · +${inr(kp)}</span></button>`;
      dKit.querySelectorAll<HTMLButtonElement>(".opt").forEach((option) => {
        option.onclick = () => {
          kit = Number(option.dataset.k);
          dKit.querySelectorAll(".opt").forEach((node) => node.classList.toggle("on", node === option));
          upd();
        };
      });
      dAdd.classList.remove("on");
      dShots.innerHTML = part.shots
        .map((id, k) => {
          const shot = partById(id);
          return `<button data-src="${shot.src}" data-n="${k}"><img alt="${shot.alt}" src="${shot.src}"></button>`;
        })
        .join("");
      dShots.querySelectorAll<HTMLButtonElement>("button").forEach((button) => {
        button.onclick = () => {
          const lbImg = $<HTMLImageElement>("#cp-lbImg");
          const lbCap = $("#cp-lbCap");
          const lightbox = $("#cp-lightbox");
          if (!lbImg || !lbCap || !lightbox) return;
          lbImg.src = button.dataset.src ?? "";
          lbCap.textContent = part.name.toUpperCase();
          lightbox.classList.add("on");
        };
      });
      dBuy.classList.remove("done");
      upd(true);
      dScroll.scrollTop = 0;
      tween = null;
      drawerLockIndex = index;
      drawerLockY = heroTop() + index * SEG;
      scrollToY(drawerLockY);
      pos = index;
      posS = index;
      setActive(index, true);
      root.classList.add("drawer");
      $("#cp-pill")?.classList.remove("on");
      document.body.classList.add("parts-drawer-open");
    };

    const renderCart = () => {
      const cartN = $("#cp-cartN");
      const cartList = $("#cp-cartList");
      const cartSum = $("#cp-cartSum");
      if (!cartN || !cartList || !cartSum) return;
      cartN.textContent = String(cart.length);
      cartList.innerHTML = cart.length
        ? cart
            .map((line, k) => {
              const part = parts[line.i];
              return `<div class="cl"><img alt="" src="${partById(part.id).src}"><div><b>${part.name}</b><span>${line.kit ? "Fit kit" : "Part only"}${line.warr ? " · 24m cover" : ""}</span></div><em>${inr(line.price)}</em><button data-k="${k}" aria-label="Remove">✕</button></div>`;
            })
            .join("")
        : '<div class="empty">Your list is empty. Turn the ring and pick a part.</div>';
      cartSum.textContent = inr(cart.reduce((sum, line) => sum + line.price, 0));
      cartList.querySelectorAll<HTMLButtonElement>("button").forEach((button) => {
        button.onclick = (event) => {
          event.stopPropagation();
          cart.splice(Number(button.dataset.k), 1);
          renderCart();
        };
      });
    };

    parts.forEach((part, index) => {
      const el = document.createElement("div");
      el.className = "item";
      const photo = partById(part.id);
      el.innerHTML = `<img class="cam" alt="${photo.alt}" src="${photo.src}" style="transform:scale(${part.sc})"><div class="hit"></div>`;
      part.acc.forEach((spec) => {
        const wrap = document.createElement("div");
        wrap.className = "acc";
        const accPhoto = partById(spec[0]);
        wrap.innerHTML = `<img alt="${accPhoto.alt}" src="${accPhoto.src}">`;
        el.appendChild(wrap);
        part.accLive.push(Object.assign([...spec] as AccSpec, { el: wrap, s: 0, v: 0, seed: Math.random() }) as LiveAcc);
      });
      items.appendChild(el);
      part.el = el;
      part.camImg = el.querySelector(".cam") as HTMLImageElement;
      part.i = index;
    });

    if (dots) {
      dots.innerHTML = parts.map((part) => `<button aria-label="${part.name}"></button>`).join("");
    }
    const iTot = $("#cp-iTot");
    if (iTot) iTot.textContent = pad(N);
    geom();
    heroTop();

    const onResize = () => {
      geom();
      heroTop();
      if (drawerOpen()) {
        drawerLockY = heroTop() + drawerLockIndex * SEG;
        pinDrawerPart();
        setActive(drawerLockIndex, true);
        return;
      }
      setActive(active, true);
    };
    on(window, "resize", onResize);
    on(window, "scroll", () => {
      lastScroll = performance.now();
      if (drawerOpen()) {
        pinDrawerPart();
        return;
      }
      if (scrollY() > heroTop() + 20) touched = true;
    }, { passive: true });

    $$("#cp-dots button").forEach((button, index) => {
      button.addEventListener("click", () => {
        if (drawerOpen()) return;
        goTo(index);
      });
    });

    on(
      window,
      "wheel",
      ((event: WheelEvent) => {
        if (drawerOpen()) {
          const target = event.target as HTMLElement | null;
          const scroller = target?.closest("#cp-dScroll") as HTMLElement | null;
          if (!target?.closest("#cp-drawer")) {
            event.preventDefault();
            return;
          }
          if (scroller) {
            const atTop = scroller.scrollTop <= 0 && event.deltaY < 0;
            const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1 && event.deltaY > 0;
            if (atTop || atBottom) event.preventDefault();
          }
          return;
        }
        const top = heroTop();
        const end = top + (N - 1) * SEG;
        const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
        if (scrollY() < top - 4 || scrollY() > end + 4) return;
        const p = Math.round(scrollPos());
        if ((delta > 0 && p >= N - 1 && !tween) || (delta < 0 && p <= 0 && !tween && scrollY() <= top + 2)) return;
        event.preventDefault();
        touched = true;
        const now = performance.now();
        if (now - wT > 220) wAcc = 0;
        wT = now;
        wAcc += delta;
        if (now < wLock) return;
        if (Math.abs(wAcc) > 24) {
          goTo(Math.round(pos) + (wAcc > 0 ? 1 : -1), 760);
          wAcc = 0;
          wLock = now + 620;
        }
      }) as EventListener,
      { passive: false },
    );

    on(
      window,
      "touchmove",
      ((event: TouchEvent) => {
        if (!drawerOpen()) return;
        const target = event.target as HTMLElement | null;
        if (!target?.closest("#cp-drawer")) event.preventDefault();
      }) as EventListener,
      { passive: false },
    );

    on(window, "keydown", ((event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDrawer();
        $("#cp-lightbox")?.classList.remove("on");
        $("#cp-cartDrop")?.classList.remove("on");
      }
      if (drawerOpen()) return;
      const inHero = scrollY() < heroTop() + (N - 1) * SEG + 10 && scrollY() > heroTop() - 40;
      if (inHero && (event.key === "ArrowRight" || event.key === "ArrowDown")) {
        event.preventDefault();
        goTo(Math.round(pos) + 1);
      }
      if (inHero && (event.key === "ArrowLeft" || event.key === "ArrowUp")) {
        event.preventDefault();
        goTo(Math.round(pos) - 1);
      }
      if (inHero && event.key === "Enter") openDrawer(active);
    }) as EventListener);

    stick.addEventListener("pointerdown", (event) => {
      if (drawerOpen()) return;
      if ((event.target as HTMLElement).closest("button,#cp-buy")) return;
      drag = {
        x: event.clientX,
        y: event.clientY,
        p: scrollPos(),
        lx: event.clientX,
        lt: performance.now(),
        v: 0,
        moved: false,
        target: event.target,
      };
      stick.setPointerCapture(event.pointerId);
      tween = null;
    });
    stick.addEventListener("pointermove", (event) => {
      if (!drag) return;
      const dx = event.clientX - drag.x;
      if (Math.abs(dx) > 6) {
        drag.moved = true;
        stick.classList.add("grab");
        touched = true;
      }
      if (!drag.moved) return;
      const per = RI * DELTA;
      const np = Math.max(-0.35, Math.min(N - 1 + 0.35, drag.p - dx / per));
      scrollToY(heroTop() + Math.max(0, Math.min(N - 1, np)) * SEG);
      const now = performance.now();
      const dt = Math.max(1, now - drag.lt);
      drag.v = drag.v * 0.7 + ((-(event.clientX - drag.lx) / per / dt) * 1000) * 0.3;
      drag.lx = event.clientX;
      drag.lt = now;
    });
    stick.addEventListener("pointerup", () => {
      stick.classList.remove("grab");
      if (!drag) return;
      const current = drag;
      drag = null;
      if (!current.moved) {
        const hit = (current.target as HTMLElement | null)?.closest(".hit");
        if (hit) {
          const index = parts.findIndex((part) => part.el.contains(hit));
          if (index === active) openDrawer(index);
          else goTo(index);
        }
        return;
      }
      goTo(Math.round(scrollPos() + Math.max(-1.2, Math.min(1.2, current.v * 0.22))));
    });

    on(window, "pointermove", ((event: PointerEvent) => {
      mx = event.clientX;
      my = event.clientY;
      const pill = $("#cp-pill");
      if (pill) pill.style.transform = `translate(${mx + 26}px,${my + 30}px) scale(${pill.classList.contains("on") ? 1 : 0.5})`;
      const target = document.elementFromPoint(mx, my);
      const hovering = Boolean(target && target.classList?.contains("hit") && parts[active] && parts[active].el.contains(target));
      if (hovering !== hov) {
        hov = hovering;
        $("#cp-reticle")?.classList.toggle("on", hovering && !drag);
        pill?.classList.toggle("on", hovering && !drag);
      }
    }) as EventListener);

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (drawerOpen()) {
        pinDrawerPart();
        tween = null;
        pos = drawerLockIndex;
        posS = drawerLockIndex;
        vel = 0;
        prevS = drawerLockIndex;
        if (active !== drawerLockIndex) setActive(drawerLockIndex, true);
      } else {
        if (tween) {
          const k = Math.min(1, (now - tween.t0) / tween.dur);
          const eased = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
          scrollToY(tween.from + (tween.to - tween.from) * eased);
          if (k >= 1) tween = null;
        }
        if (!tween && !drag && now - lastScroll > 170 && scrollY() < heroTop() + (N - 1) * SEG + SEG * 0.45 && scrollY() > heroTop() - 5) {
          const p = scrollPos();
          if (Math.abs(p - Math.round(p)) > 0.004) goTo(Math.round(p), 520);
        }
        pos = scrollPos();
        posS += (pos - posS) * (1 - Math.exp(-dt * 11));
        vel += ((posS - prevS) / Math.max(dt, 1e-4) - vel) * 0.25;
        prevS = posS;
        const ia = Math.round(posS);
        if (ia !== active) setActive(ia);
      }
      if (scrollY() > heroTop() + (N - 1) * SEG + H * 1.05) {
        raf = requestAnimationFrame(loop);
        return;
      }
      const rr = -posS * DELTA;
      if (ringRot === null || Math.abs(rr - ringRot) > 1e-5) {
        drawRing(rr);
        ringRot = rr;
      }
      const blur = Math.min(7, Math.abs(vel) * 2.6);
      parts.forEach((part, index) => {
        const d = index - posS;
        const a = -Math.PI / 2 + d * DELTA;
        const x = CX + Math.cos(a) * RI;
        const y = CY + Math.sin(a) * RI;
        const deg = (d * DELTA * 180) / Math.PI;
        const vis = Math.abs(d) < 1.9;
        if (part.vis !== vis) {
          part.vis = vis;
          part.el.style.visibility = vis ? "" : "hidden";
        }
        if (!vis) return;
        const lift = hov && index === active ? 1.035 : 1;
        part.el.style.transform = `translate(${x - IW / 2}px,${y - IH / 2}px) rotate(${deg}deg) scale(${lift})`;
        const bq = Math.round(blur * 2) / 2;
        if (part.bq !== bq) {
          part.bq = bq;
          part.camImg.style.filter = bq > 0 ? `blur(${bq}px) drop-shadow(0 24px 26px rgba(0,0,0,.75))` : "";
        }
        const op = (1 - Math.min(0.62, Math.abs(d) * 0.5)).toFixed(2);
        if (part.op !== op) {
          part.op = op;
          part.camImg.style.opacity = op;
        }
        const want = Math.max(0, 1 - Math.abs(d) * 1.15);
        part.accLive.forEach((acc, k) => {
          const K = 90 - k * 12;
          const Cd = 13;
          acc.v += ((want - acc.s) * K - acc.v * Cd) * dt;
          acc.s += acc.v * dt;
          if (want === 0 && acc.s < 0.002 && Math.abs(acc.v) < 0.002) {
            if (acc.el.style.opacity !== "0") acc.el.style.opacity = "0";
            return;
          }
          const sc = Math.max(0, acc.s);
          const spread = 1 + (1 - sc) * 0.9 + Math.sin((now / 1000) * 0.8 + acc.seed * 6) * 0.015;
          const ax = acc[1] * IW * spread;
          const ay = acc[2] * IW * spread;
          const w = IW * acc[4];
          acc.el.style.transform = `translate(${IW / 2 + ax - w / 2}px,${IH / 2 + ay - w / 2}px) rotate(${acc[3] + (1 - sc) * 80 * (acc.seed - 0.5) + Math.sin((now / 1000) * 0.6 + acc.seed * 9) * 2}deg)`;
          acc.el.style.opacity = Math.max(0, Math.min(1, sc * 1.4)).toFixed(3);
        });
      });
      if (hov && parts[active]) {
        const d = active - posS;
        const a = -Math.PI / 2 + d * DELTA;
        const x = CX + Math.cos(a) * RI;
        const y = CY + Math.sin(a) * RI;
        const rw = IW * 0.86;
        const rh = IH * 0.92;
        const reticle = $("#cp-reticle");
        if (reticle) {
          reticle.style.transform = `translate(${x - rw / 2}px,${y - rh / 2}px)`;
          reticle.style.width = `${rw}px`;
          reticle.style.height = `${rh}px`;
        }
      }
      const hint = $("#cp-hint");
      if (hint) hint.style.opacity = touched ? "0" : "1";
      raf = requestAnimationFrame(loop);
    };

    setActive(0, true);
    void document.fonts.ready.then(() => {
      geom();
      raf = requestAnimationFrame((time) => {
        last = time;
        loop(time);
      });
    });

    $("#cp-dAdd")?.addEventListener("click", () => {
      warr = !warr;
      $("#cp-dAdd")?.classList.toggle("on", warr);
      upd();
    });
    $("#cp-dClose")?.addEventListener("click", closeDrawer);
    $("#cp-scrim")?.addEventListener("click", closeDrawer);
    $("#cp-viewBtn")?.addEventListener("click", () => openDrawer(active));
    $("#cp-lightbox")?.addEventListener("click", () => $("#cp-lightbox")?.classList.remove("on"));

    const dPlate = $("#cp-dPlate");
    dPlate?.addEventListener("pointermove", (event) => {
      const rect = dPlate.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      const cam = $<HTMLImageElement>("#cp-dCam");
      if (cam) cam.style.transform = `scale(${parts[dI].sc}) rotateY(${x * 24}deg) rotateX(${-y * 20}deg) rotateZ(${x * -6}deg)`;
    });
    dPlate?.addEventListener("pointerleave", () => {
      const cam = $<HTMLImageElement>("#cp-dCam");
      if (cam) cam.style.transform = `scale(${parts[dI].sc})`;
    });

    $("#cp-dBuy")?.addEventListener("click", () => {
      const part = parts[dI];
      cart.push({ i: dI, kit, warr, price: curPrice() });
      const buy = $("#cp-dBuy");
      if (buy) {
        buy.classList.add("done");
        buy.innerHTML = "Added to list ✓";
      }
      $("#cp-flash")?.animate([{ opacity: 0 }, { opacity: 0.85, offset: 0.12 }, { opacity: 0 }], { duration: 420, easing: "ease-out" });
      const cam = $<HTMLImageElement>("#cp-dCam");
      const cartN = $("#cp-cartN");
      if (cam && cartN) {
        const from = cam.getBoundingClientRect();
        const to = cartN.getBoundingClientRect();
        const flyer = document.createElement("img");
        flyer.src = cam.src;
        flyer.style.cssText = `position:fixed;z-index:97;left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px;object-fit:contain;pointer-events:none;background:var(--white)`;
        document.body.appendChild(flyer);
        flyer.animate(
          [
            { transform: "none", opacity: 1 },
            { transform: `translate(${(to.left - from.left) * 0.5}px,${(to.top - from.top) * 0.5 - 90}px) scale(.5) rotate(-12deg)`, opacity: 1, offset: 0.55 },
            { transform: `translate(${to.left - from.left - from.width / 2 + to.width / 2}px,${to.top - from.top - from.height / 2 + to.height / 2}px) scale(.06) rotate(25deg)`, opacity: 0.5 },
          ],
          { duration: 900, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" },
        );
        window.setTimeout(() => {
          flyer.remove();
          renderCart();
          const button = $("#cp-cartBtn");
          button?.classList.add("bump");
          window.setTimeout(() => button?.classList.remove("bump"), 420);
        }, 880);
      }
      window.setTimeout(() => {
        closeDrawer();
        toast(part, `${part.name}${kit ? " · fit kit" : ""} added to list`);
        window.setTimeout(() => {
          const buyBtn = $("#cp-dBuy");
          if (!buyBtn) return;
          buyBtn.classList.remove("done");
          buyBtn.innerHTML = `Add to list · <span id="cp-dPrice">${inr(curPrice())}</span>`;
        }, 800);
      }, 950);
    });

    renderCart();
    $("#cp-cartBtn")?.addEventListener("click", (event) => {
      event.stopPropagation();
      $("#cp-cartDrop")?.classList.toggle("on");
    });
    $("#cp-checkout")?.addEventListener("click", () => {
      $("#cp-cartDrop")?.classList.remove("on");
      toast(null, cart.length ? "Message for price — checkout stays with the studio" : "Your list is empty");
    });
    on(window, "pointerdown", ((event: PointerEvent) => {
      if (!(event.target as HTMLElement).closest("#cp-cartDrop,#cp-cartBtn")) $("#cp-cartDrop")?.classList.remove("on");
    }) as EventListener);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(toastTimer);
      cleanups.forEach((fn) => fn());
      items.innerHTML = "";
      closeDrawer();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      id="parts"
      className="cycle-parts relative isolate bg-[var(--black)] text-[var(--white)]"
      aria-labelledby="cp-title"
    >
      <div className="cp-grain pointer-events-none" />
      <button id="cp-cartBtn" type="button" className="font-[family-name:var(--font-jetbrains)]">
        LIST <span id="cp-cartN">0</span>
      </button>
      <div id="cp-cartDrop">
        <div id="cp-cartList" />
        <div id="cp-cartTot">
          <span>Total</span>
          <b id="cp-cartSum">₹0</b>
        </div>
        <button className="btn" id="cp-checkout" type="button" style={{ width: "100%", justifyContent: "center" }}>
          Message for price
        </button>
      </div>

      <div id="cp-hero">
        <div id="cp-stick">
          <div id="cp-topLight" />
          <canvas id="cp-discC" />
          <canvas id="cp-ringC" />
          <div id="cp-items" />
          <div id="cp-shade" />
          <div id="cp-reticle">
            <i />
            <i />
            <i />
            <i />
            <div className="ctr" />
          </div>
          <div id="cp-mark">
            <div className="tri" />
            <div id="cp-fread">{FIRST_PART.f}</div>
          </div>
          <div id="cp-hint">
            <svg viewBox="0 0 24 12" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M1 6h22M5 2 1 6l4 4M19 2l4 4-4 4" />
            </svg>
            SCROLL OR DRAG TO TURN THE WHEEL
          </div>
          <div id="cp-copy">
            <div className="idx">
              <span id="cp-iNow">01</span>
              <i>
                <b id="cp-iBar" />
              </i>
              <span id="cp-iTot">{pad(RING_PARTS.length)}</span>
            </div>
            <h2 id="cp-title">
              <span className="ln">
                <span>{FIRST_PART.name.toUpperCase()}</span>
              </span>
            </h2>
            <div id="cp-sub">{FIRST_PART.type} · {FIRST_PART.year}</div>
            <p id="cp-desc" />
            <div id="cp-chips" />
            <div id="cp-buy">
              <span id="cp-price">{inr(FIRST_PART.price)}</span>
              <button className="btn" id="cp-viewBtn" type="button">
                View details
                <svg width="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M2 7h10M8 3l4 4-4 4" />
                </svg>
              </button>
            </div>
          </div>
          <div id="cp-dots" />
        </div>
      </div>

      <div id="cp-scrim" />
      <aside id="cp-drawer">
        <button id="cp-dClose" type="button" aria-label="Close">
          <svg viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.6">
            <path d="M1 1l12 12M13 1 1 13" />
          </svg>
        </button>
        <div id="cp-dScroll">
          <div className="d-in">
            <div className="lab" id="cp-dIdx">
              01 / {pad(RING_PARTS.length)}
            </div>
            <div id="cp-dPlate">
              {/* Animation writes src/transform on this node, so a plain img is required. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img id="cp-dCam" alt="" />
            </div>
            <div>
              <div id="cp-dTitle">{FIRST_PART.name.toUpperCase()}</div>
              <p id="cp-dDesc" />
            </div>
            <div>
              <div className="lab dh">Specs</div>
              <div id="cp-dSpecs" />
            </div>
            <div>
              <div className="lab dh">Condition</div>
              <div id="cp-dCond" />
            </div>
            <div>
              <div className="lab dh">Kit</div>
              <div id="cp-dKit" />
              <div id="cp-dAdd">
                <div>
                  <b>Extended cover · 24 months</b>
                  <span>Free re-check in year two</span>
                </div>
                <div className="tog" />
              </div>
            </div>
            <div>
              <div className="lab dh">From the archive</div>
              <div id="cp-dShots" />
            </div>
          </div>
        </div>
        <div id="cp-dFoot">
          <button className="btn" id="cp-dBuy" type="button">
            Add to list · <span id="cp-dPrice">{inr(FIRST_PART.price)}</span>
          </button>
        </div>
      </aside>
      <div id="cp-lightbox">
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img id="cp-lbImg" alt="" />
          <figcaption>
            <span id="cp-lbCap">{FIRST_PART.name.toUpperCase()}</span>
            <span>▸ ARCHIVE</span>
          </figcaption>
        </figure>
      </div>
      <div id="cp-flash" />
      <div id="cp-toast">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img id="cp-tImg" alt="" />
        <span id="cp-tTxt" />
      </div>
      <div id="cp-pill">
        <i />
        VIEW DETAILS
      </div>
    </section>
  );
}
