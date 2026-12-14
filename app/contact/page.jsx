import LogoStage from "@/components/LogoStage";
import ContactForm from "@/components/ContactForm";
import { CONTACT_ASIDE, CONTACT_ENQUIRY_OPTIONS, CONTACT_HERO } from "@/data/legal";

export const metadata = {
  title: "Contact Us — VeVuild Technologies",
  description:
    "Get in touch with VeVuild Technologies for custom software, web & mobile, AI & ML, IoT & mobility, and technology consulting.",
  openGraph: {
    title: "Contact Us — VeVuild Technologies",
    description:
      "Get in touch with VeVuild Technologies for custom software, web & mobile, AI & ML, IoT & mobility, and technology consulting.",
    type: "website",
    siteName: "VeVuild Technologies",
  },
};

export default function ContactPage() {
  return (
    <main id="main">
      <LogoStage />

      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">{CONTACT_HERO.kicker}</p>
          <h1>{CONTACT_HERO.title}</h1>
          <p className="page-lead">{CONTACT_HERO.lead}</p>
        </div>
      </section>

      <section className="sec-dark" aria-labelledby="enquiry-heading">
        <div className="wrap contact-grid">
          <ContactForm enquiryOptions={CONTACT_ENQUIRY_OPTIONS} />

          <aside
            className="contact-aside reveal"
            aria-label="Direct contact channels"
          >
            {CONTACT_ASIDE.map((block) => (
              <div key={block.kicker} className="contact-block">
                <p className="kicker">{block.kicker}</p>
                <h3>{block.title}</h3>
                {block.description && <p>{block.description}</p>}
                {block.links.map((link) => (
                  <a
                    key={link.label}
                    className="contact-link"
                    href={link.href}
                    rel={link.external ? "noopener noreferrer" : undefined}
                  >
                    {link.label}
                  </a>
                ))}
                {block.note && (
                  <p style={{ fontSize: "15px" }}>{block.note}</p>
                )}
              </div>
            ))}
          </aside>
        </div>
      </section>
    </main>
  );
}
