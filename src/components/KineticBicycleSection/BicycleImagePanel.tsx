import Image from "next/image";

type BicycleImagePanelProps = {
  src: string;
  alt: string;
  side: "left" | "right";
};

export function BicycleImagePanel({ src, alt, side }: BicycleImagePanelProps) {
  return (
    <figure
      className={`kinetic-panel kinetic-panel--${side}`}
      data-kinetic={side === "left" ? "panel-left" : "panel-right"}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={side === "left" ? "(max-width: 767px) 46vw, 24vw" : "(max-width: 767px) 46vw, 22vw"}
        className="kinetic-panel__image"
      />
    </figure>
  );
}
