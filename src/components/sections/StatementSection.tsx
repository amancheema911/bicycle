import { WordReveal } from "@/components/animations/TextReveal";
import { SectionLabel } from "@/components/ui/SectionLabel";

export function StatementSection() {
  return (
    <section className="statement-section" aria-labelledby="philosophy-heading">
      <SectionLabel>02 — THE PHILOSOPHY</SectionLabel>
      <h2 id="philosophy-heading" className="sr-only">The Philosophy</h2>
      <WordReveal
        className="statement-section__copy"
        text="Every detail has a purpose. Every movement has a story."
      />
    </section>
  );
}
