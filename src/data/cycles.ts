export type CycleCategory = "Trail" | "City" | "Kids" | "Ladies";

export type CycleProduct = {
  id: string;
  name: string;
  finish: string;
  category: CycleCategory;
  src: string;
  alt: string;
  accent: string;
  summary: string;
  highlights: string[];
};

export const cycles: CycleProduct[] = [
  {
    id: "infiny-black",
    name: "Infiny",
    finish: "Black / Cyan",
    category: "Trail",
    src: "/assets/images/cycles/DSC02948-1.png",
    alt: "Black VIXEN Infiny mountain bicycle with cyan and yellow graphics",
    accent: "#3ec6ff",
    summary: "A disc-brake trail bike with a suspension fork and a sharp black studio finish.",
    highlights: ["Front suspension", "Disc brakes", "Trail geometry"],
  },
  {
    id: "driftt-navy",
    name: "Driftt",
    finish: "Navy / Orange",
    category: "Trail",
    src: "/assets/images/cycles/DSC02957.JPG",
    alt: "Navy VIXEN Driftt mountain bicycle with orange graphics",
    accent: "#ff7a1a",
    summary: "Navy trail Driftt with orange graphics, mudguards, and a suspension fork.",
    highlights: ["Front suspension", "Mudguards", "Bottle cage"],
  },

  {
    id: "weasel-olive",
    name: "Weasel",
    finish: "Olive",
    category: "Trail",
    src: "/assets/images/cycles/c.JPG",
    alt: "Olive green VIXEN Weasel mountain bicycle with black fork",
    accent: "#8aa35a",
    summary: "Olive Weasel with mudguards, upright bars, and a tough everyday trail look.",
    highlights: ["Mudguards", "Upright bars", "Knobby tires"],
  },

  {
    id: "hype-red",
    name: "Hype",
    finish: "Red",
    category: "City",
    src: "/assets/images/cycles/DSC02952.png",
    alt: "Red VIXEN Hype hybrid bicycle with disc brakes and mudguards",
    accent: "#ff2a2a",
    summary: "Fast red hybrid with disc brakes, mudguards, and a long rear guard.",
    highlights: ["Disc brakes", "Mudguards", "Hybrid stance"],
  },

  {
    id: "daizzy-cyan",
    name: "Daizzy",
    finish: "Cyan / Pink",
    category: "Ladies",
    src: "/assets/images/cycles/DSC02968.png",
    alt: "Cyan VIXEN Daizzy ladies bicycle with pink guards and front basket",
    accent: "#ff4fa3",
    summary: "Cyan Daizzy ladies bike with a step-through frame, basket, chain guard, and full mudguards.",
    highlights: ["Step-through frame", "Front basket", "Chain guard"],
  },
  {
    id: "buddy-blue",
    name: "Buddy",
    finish: "Blue / Lime",
    category: "Kids",
    src: "/assets/images/cycles/DSC02981.png",
    alt: "Blue and lime VIXEN Buddy kids bicycle with training wheels",
    accent: "#d6f23a",
    summary: "Blue Buddy with lime graphics, basket, and stable training wheels.",
    highlights: ["Training wheels", "Front basket", "Chain guard"],
  },
  {
    id: "vixen-orange-kids",
    name: "Vixen",
    finish: "Black / Orange",
    category: "Kids",
    src: "/assets/images/cycles/DSC02975.JPG",
    alt: "Black and orange VIXEN kids bicycle with training wheels",
    accent: "#ff7a1a",
    summary: "Black kids Vixen with orange graphics, rack, and training wheels.",
    highlights: ["Training wheels", "Rear rack", "Chain guard"],
  },
  {
    id: "driftt-pink",
    name: "Driftt",
    finish: "Pink",
    category: "Kids",
    src: "/assets/images/cycles/DSC02977.JPG",
    alt: "Pink VIXEN Driftt kids bicycle with training wheels",
    accent: "#ff5cb0",
    summary: "Pink Driftt kids bike with number plate, bottle, and training wheels.",
    highlights: ["Training wheels", "Number plate", "Chain guard"],
  },
];
