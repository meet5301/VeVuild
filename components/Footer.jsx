import { COMPANY } from "@/data/company";
import {
  FOOTER_COMPANY,
  FOOTER_LEGAL,
  FOOTER_NAVIGATION,
} from "@/data/navigation";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <p className="footer-brand">{COMPANY.name}</p>
            <p className="footer-desc">{COMPANY.footerDescription}</p>
          </div>

          <div className="footer-col">
            <h3>Navigation</h3>
            <ul className="footer-list">
              {FOOTER_NAVIGATION.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>{item.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3>Company</h3>
            <ul className="footer-list">
              {FOOTER_COMPANY.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>{item.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3>Connect</h3>
            <ul className="footer-list">
              {COMPANY.connectLinks.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    rel={item.external ? "noopener noreferrer" : undefined}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="footer-wordmark" aria-hidden="true">
          {COMPANY.wordmark}
        </p>

        <div className="footer-bottom">
          <p>{COMPANY.copyright}</p>
          <div className="footer-legal">
            {FOOTER_LEGAL.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
