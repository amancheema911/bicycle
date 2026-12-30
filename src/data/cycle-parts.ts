export type CyclePart = {
  id: string;
  file: string;
  name: string;
  alt: string;
};

const PART_DIR = "/assets/images/cycle-parts";

function partSrc(file: string): string {
  return `${PART_DIR}/${encodeURIComponent(file)}`;
}

export const cycleParts: Array<CyclePart & { src: string }> = [
  {
    id: "black-disc-hub",
    file: "DSC02871.JPG",
    name: "Black disc hub",
    alt: "Black VIXEN disc hub with a silver locknut",
  },
  {
    id: "guarded-crankset-drive",
    file: "DSC02878.JPG",
    name: "Guarded crankset",
    alt: "Black VIXEN crankset with a full chainring guard",
  },
  {
    id: "chrome-crankset",
    file: "DSC02892.JPG",
    name: "Chrome crankset",
    alt: "Chrome VIXEN crankset with a polished chainring",
  },
  {
    id: "graphic-saddle",
    file: "DSC02895.JPG",
    name: "Graphic saddle",
    alt: "Black VIXEN saddle with blue, yellow, and orange graphics",
  },
  {
    id: "stem",
    file: "DSC02903.JPG",
    name: "Stem",
    alt: "Black VIXEN stem with silver clamp bolts",
  },
  {
    id: "freewheel-cluster",
    file: "DSC02907.JPG",
    name: "Freewheel cluster",
    alt: "Multi-speed freewheel cluster with a black lockring",
  },
  {
    id: "brake-lever",
    file: "DSC02919.JPG",
    name: "Brake lever",
    alt: "Black VIXEN brake lever with a silver barrel adjuster",
  },
  {
    id: "headset-cup",
    file: "DSC02923.JPG",
    name: "Headset cup",
    alt: "Black bicycle headset cup",
  },
  {
    id: "bottle-cage",
    file: "DSC02926.JPG",
    name: "Bottle cage",
    alt: "Black bicycle bottle cage",
  },
  {
    id: "mudguards-black",
    file: "DSC02934.JPG",
    name: "Mudguards",
    alt: "Black bicycle mudguards",
  },

].map((part) => ({
  ...part,
  src: partSrc(part.file),
}));

export function partById(id: string) {
  const part = cycleParts.find((item) => item.id === id);
  if (!part) {
    throw new Error(`Unknown cycle part: ${id}`);
  }
  return part;
}
