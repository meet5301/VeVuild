import LogoStage from "@/components/LogoStage";
import CtaBand from "@/components/CtaBand";
import {
  INDUSTRIES_CAPABILITIES,
  INDUSTRIES_CTA,
  INDUSTRIES_HERO,
  INDUSTRIES_SECTORS,
} from "@/data/industries";

export const metadata = {
  title: "Industries — VeVuild Technologies",
  description:
    "Discover how VeVuild Technologies applies software, AI, IoT and connected mobility across core sectors.",
  openGraph: {
    title: "Industries — VeVuild Technologies",
    description:
      "Discover how VeVuild Technologies applies software, AI, IoT and connected mobility across core sectors.",
    type: "website",
    siteName: "VeVuild Technologies",
  },
};

export default function IndustriesPage() {
  return (
    <main id="main">
      <LogoStage />

      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">{INDUSTRIES_HERO.kicker}</p>
          <h1>{INDUSTRIES_HERO.title}</h1>
          <p className="page-lead">{INDUSTRIES_HERO.lead}</p>
        </div>
      </section>

      <section className="sec-dark" aria-labelledby="sectors-title">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="kicker">{INDUSTRIES_SECTORS.kicker}</p>
              <h2 id="sectors-title">{INDUSTRIES_SECTORS.title}</h2>
            </div>
          </div>

          <div className="industries-grid reveal">
            {INDUSTRIES_SECTORS.items.map((item) => (
              <article key={item.num} className="industry-card">
                <p className="card-num">{item.num}</p>
                <h2>{item.title}</h2>
                <p>{item.description}</p>
              </article>
            ))}
          </div>

          {INDUSTRIES_SECTORS.placeholderNote && (
            <p className="placeholder-note">
              {INDUSTRIES_SECTORS.placeholderNote}
            </p>
          )}
        </div>
      </section>

      <section className="sec-surface" aria-labelledby="sector-chips">
        <div className="wrap reveal">
          <div className="sec-head">
            <div>
              <p className="kicker">{INDUSTRIES_CAPABILITIES.kicker}</p>
              <h2 id="sector-chips">{INDUSTRIES_CAPABILITIES.title}</h2>
            </div>
          </div>
          <div className="chips-row">
            {INDUSTRIES_CAPABILITIES.chips.map((chip) => (
              <a key={chip.href} className="chip-link" href={chip.href}>
                {chip.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <CtaBand {...INDUSTRIES_CTA} />
    </main>
  );
}
