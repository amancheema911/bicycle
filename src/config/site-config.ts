import frameManifest from "./frame-manifest.json";

export type FrameSequenceConfig = {
  count: number;
  desktopPath: string;
  mobilePath: string;
  filePrefix: string;
  fileExtension: string;
  pad: number;
};

export type ChapterRange = {
  id: string;
  start: number;
  end: number;
};

export type CalloutConfig = {
  id: string;
  label: string;
  description: string;
  /** Dot position as percentage of the stage. */
  x: number;
  y: number;
  /** Label anchor as percentage of the stage. */
  labelX: number;
  labelY: number;
  align: "left" | "right";
};

export type NavItem = {
  label: string;
  href: string;
  cursor: "VIEW" | "EXPLORE" | "CONFIGURE" | "MENU";
};

export type SocialLink = {
  label: string;
  href: string;
};

export type SiteConfig = {
  brand: string;
  product: string;
  tagline: string;
  url: string;
  description: string;
  ctaHref: string;
  contactHref: string;
  social: SocialLink[];
  nav: NavItem[];
  footerNav: NavItem[];
  breakpoint: number;
  easing: string;
  colors: {
    asphalt: string;
    graphite: string;
    burgundy: string;
    studioRed: string;
    studioOrange: string;
    bone: string;
    fog: string;
    xenon: string;
    taillight: string;
    hairline: string;
  };
  frames: {
    hero: FrameSequenceConfig;
    dismantle: FrameSequenceConfig;
  };
  sections: {
    heroHeight: string;
    heroHeightMobile: string;
    dismantleHeight: string;
    dismantleHeightMobile: string;
    statementMinHeight: string;
    ctaMinHeight: string;
  };
  chapters: {
    hero: ChapterRange[];
    heroFadeStart: number;
    dismantleCalloutsStart: number;
  };
  canvas: {
    dprCap: number;
    lerp: number;
    background: string;
  };
  preload: {
    initialHeroFrames: number;
    timeoutMs: number;
    concurrency: number;
  };
  cursor: {
    lerp: number;
    clickMs: number;
  };
  grain: {
    fps: number;
    opacity: number;
    tileSize: number;
  };
  textReveal: {
    durationMs: number;
    staggerMs: number;
  };
  scrollProgress: {
    color: string;
    height: number;
  };
  reducedMotionFrames: {
    hero: number[];
    dismantle: number[];
  };
  callouts: CalloutConfig[];
  gallery: {
    id: string;
    number: string;
    title: string;
    description: string;
    src: string;
    alt: string;
  }[];
};

const pad = 4;

export const siteConfig: SiteConfig = {
  brand: "VIXEN",
  product: "The Road Series",
  tagline: "Engineering the Art of Motion.",
  url: "http://localhost:3000",
  description:
    "VIXEN is a premium aerodynamic road bicycle. A cinematic study of form, carbon engineering, and precision craft.",
  ctaHref: "#details",
  contactHref: "#explore",
  social: [],
  nav: [
    { label: "The Bicycle", href: "#bicycle", cursor: "EXPLORE" },
    { label: "Engineering", href: "#engineering", cursor: "EXPLORE" },
    { label: "Parts", href: "#parts", cursor: "VIEW" },
    { label: "Products", href: "#products", cursor: "VIEW" },
  ],
  footerNav: [
    { label: "The Bicycle", href: "#bicycle", cursor: "EXPLORE" },
    { label: "Engineering", href: "#engineering", cursor: "EXPLORE" },
    { label: "Parts", href: "#parts", cursor: "VIEW" },
    { label: "Products", href: "#products", cursor: "VIEW" },
  ],
  breakpoint: 768,
  easing: "cubic-bezier(0.16, 1, 0.3, 1)",
  colors: {
    asphalt: "#07080A",
    graphite: "#121418",
    burgundy: "#350D13",
    studioRed: "#761A20",
    studioOrange: "#C44A24",
    bone: "#EDEAE4",
    fog: "#8A8F98",
    xenon: "#CFE3FF",
    taillight: "#E1251B",
    hairline: "rgba(237,234,228,0.12)",
  },
  frames: {
    hero: {
      count: frameManifest.heroFrameCount,
      desktopPath: "/assets/frames/hero",
      mobilePath: "/assets/frames/hero-mobile",
      filePrefix: "frame_",
      fileExtension: "webp",
      pad,
    },
    dismantle: {
      count: frameManifest.dismantleFrameCount,
      desktopPath: "/assets/frames/dismantle",
      mobilePath: "/assets/frames/dismantle-mobile",
      filePrefix: "frame_",
      fileExtension: "webp",
      pad,
    },
  },
  sections: {
    heroHeight: "600vh",
    heroHeightMobile: "420vh",
    dismantleHeight: "350vh",
    dismantleHeightMobile: "260vh",
    statementMinHeight: "100vh",
    ctaMinHeight: "100vh",
  },
  chapters: {
    hero: [
      { id: "intro", start: 0, end: 0.12 },
      { id: "move", start: 0.22, end: 0.4 },
      { id: "purpose", start: 0.5, end: 0.68 },
      { id: "series", start: 0.8, end: 1 },
    ],
    heroFadeStart: 0.95,
    dismantleCalloutsStart: 0.7,
  },
  canvas: {
    dprCap: 2,
    lerp: 0.15,
    background: "#000000",
  },
  preload: {
    initialHeroFrames: 40,
    timeoutMs: 12000,
    concurrency: 6,
  },
  cursor: {
    lerp: 0.18,
    clickMs: 120,
  },
  grain: {
    fps: 8,
    opacity: 0.035,
    tileSize: 128,
  },
  textReveal: {
    durationMs: 900,
    staggerMs: 80,
  },
  scrollProgress: {
    color: "#c8f31d",
    height: 1,
  },
  reducedMotionFrames: {
    hero: [0, 0.35, 0.65, 1],
    dismantle: [0, 1],
  },
  callouts: [
    {
      id: "body",
      label: "BODY",
      description: "Aerodynamic carbon frame.",
      x: 49,
      y: 47,
      labelX: 7,
      labelY: 24,
      align: "left",
    },
    {
      id: "drive",
      label: "DRIVE",
      description: "Precision drivetrain system.",
      x: 40,
      y: 78,
      labelX: 7,
      labelY: 88,
      align: "left",
    },
    {
      id: "control",
      label: "CONTROL",
      description: "Integrated braking and steering components.",
      x: 68,
      y: 30,
      labelX: 84,
      labelY: 12,
      align: "right",
    },
    {
      id: "wheels",
      label: "WHEELS",
      description: "Lightweight deep-section wheel design.",
      x: 90,
      y: 58,
      labelX: 86,
      labelY: 88,
      align: "right",
    },
  ],
  gallery: [
    {
      id: "side",
      number: "01",
      title: "Side Profile",
      description: "The complete road silhouette in studio light.",
      src: "/assets/images/vixen-side.webp",
      alt: "VIXEN road bicycle side profile in a red studio",
    },
    {
      id: "front",
      number: "02",
      title: "Front Stance",
      description: "A centred view of the aerodynamic front end.",
      src: "/assets/images/vixen-front.webp",
      alt: "VIXEN road bicycle viewed from the front",
    },
    {
      id: "rear",
      number: "03",
      title: "Rear Three-Quarter",
      description: "Seat cluster, stays, and the illuminated rear lamp.",
      src: "/assets/images/vixen-rear-quarter.webp",
      alt: "VIXEN road bicycle rear three-quarter view",
    },
    {
      id: "exploded",
      number: "04",
      title: "Exploded Study",
      description: "The bicycle separated into its visible assemblies.",
      src: "/assets/images/vixen-exploded.webp",
      alt: "Exploded view of the VIXEN bicycle components",
    },
  ],
};

export function getFrameSrc(
  sequence: FrameSequenceConfig,
  index: number,
  mobile: boolean,
): string {
  const clamped = Math.max(0, Math.min(sequence.count - 1, index));
  const n = String(clamped + 1).padStart(sequence.pad, "0");
  const base = mobile ? sequence.mobilePath : sequence.desktopPath;
  return `${base}/${sequence.filePrefix}${n}.${sequence.fileExtension}`;
}
