import LogoStage from "@/components/LogoStage";
import CtaBand from "@/components/CtaBand";
import { SERVICES_CTA, SERVICES_HERO, SERVICES_LIST } from "@/data/services";

export const metadata = {
  title: "Services — VeVuild Technologies",
  description:
    "Explore VeVuild Technologies services: AI & Machine Learning, IoT & Connected Systems, Custom Software Development, Web & Mobile Development, UI/UX & Product Design, and Cloud & Backend Engineering.",
  openGraph: {
    title: "Services — VeVuild Technologies",
    description:
      "Explore VeVuild Technologies services: AI & Machine Learning, IoT & Connected Systems, Custom Software Development, Web & Mobile Development, UI/UX & Product Design, and Cloud & Backend Engineering.",
    type: "website",
    siteName: "VeVuild Technologies",
  },
};

export default function ServicesPage() {
  return (
    <main id="main">
      <LogoStage showTopProgress={false} />

      <section className="page-hero svc-hero">
        <div className="wrap svc-hero-inner">
          <p className="kicker">{SERVICES_HERO.kicker}</p>
          <h1>{SERVICES_HERO.title}</h1>
          <p className="page-lead">{SERVICES_HERO.lead}</p>

          <nav className="anchor-nav svc-rail" aria-label="Service sections">
            {SERVICES_HERO.anchors.map((anchor, idx) => (
              <a
                key={anchor.id}
                className={`cap-chip${idx === 0 ? " is-active" : ""}`}
                href={`#${anchor.id}`}
                data-target={anchor.id}
              >
                {anchor.label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section
        className="sec-dark svc-showcase"
        aria-label="Service capabilities"
      >
        <div className="svc-progress-track" aria-hidden="true">
          <span className="svc-progress-fill" id="svc-progress-fill" />
        </div>
        <div className="wrap service-list">
          {SERVICES_LIST.map((service) => (
            <article
              key={service.id}
              className="service-block svc-card reveal"
              id={service.id}
              data-num={service.num}
            >
              <span className="svc-num" aria-hidden="true">
                {service.num}
              </span>
              <div className="svc-head">
                <p className="kicker">{service.kicker}</p>
                <h2>{service.title}</h2>
                <p className="service-outcome">{service.outcome}</p>
              </div>
              <ul className="cap-list">
                {service.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <CtaBand {...SERVICES_CTA} />
    </main>
  );
}
