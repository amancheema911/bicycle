import { siteConfig } from "@/config/site-config";
import Image from "next/image";

const seriesItems = [
  { label: "VIXEN V-20", detail: "Exploded engineering study" },
  { label: "The lineup", detail: "Twenty studio machines" },
  { label: "Component lab", detail: "Studio archive of cycle parts" },
];

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand-block">
          <a href="#bicycle" className="footer__brand" data-cursor="VIEW">
          <Image
            src="/assets/images/Vixen.png"
            alt="VIXEN"
            width={200}
            height={60}
            className="footer__logo"
          />
          </a>
          <p className="footer__tagline">{siteConfig.tagline}</p>
          <p className="technical-label">{siteConfig.product}</p>
        </div>

        <nav className="footer__col" aria-label="Footer">
          <p className="technical-label">Navigate</p>
          {siteConfig.footerNav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="footer__link"
              data-cursor={item.cursor}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="footer__col">
          <p className="technical-label">Series</p>
          {seriesItems.map((item) => (
            <div key={item.label} className="footer__series-item">
              <p className="footer__series-label">{item.label}</p>
              <p className="footer__series-detail">{item.detail}</p>
            </div>
          ))}
        </div>

        <div className="footer__col footer__enquire">
          <p className="technical-label">Enquire</p>
          <p className="footer__enquire-copy">
            Ask for current pricing and availability.
          </p>
          {/* TODO: replace href="#" with the WhatsApp link */}
          <a href="#" className="footer__cta" data-cursor="VIEW">
            <span>Message for price</span>
            <span aria-hidden="true" className="footer__cta-line" />
          </a>
        </div>
      </div>

      <div className="footer__base">
        <p className="footer__copy">© 2026 VIXEN. All rights reserved.</p>
        <a href="#bicycle" className="footer__link" data-cursor="VIEW">
          Back to top
        </a>
      </div>
    </footer>
  );
}
