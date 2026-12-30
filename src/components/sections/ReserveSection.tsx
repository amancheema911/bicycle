import { TextReveal } from "@/components/animations/TextReveal";
import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/config/site-config";

export function ReserveSection() {
  return (
    <section
      id="explore"
      className="cta-section"
      aria-labelledby="cta-heading"
      style={{ minHeight: siteConfig.sections.ctaMinHeight }}
    >
      <TextReveal as="h2" lines={["BUILT TO MOVE."]} className="cta-section__title" />
      <span id="cta-heading" className="sr-only">
        Built to move.
      </span>
      <p className="cta-section__copy">
        Discover the precision behind every VIXEN detail.
      </p>
      <Button href={siteConfig.ctaHref} cursorLabel="EXPLORE">
        EXPLORE VIXEN
      </Button>
    </section>
  );
}
