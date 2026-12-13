import LogoStage from "@/components/LogoStage";
import CtaBand from "@/components/CtaBand";
import {
  ABOUT_COMPANY_INTRO,
  ABOUT_CTA,
  ABOUT_HERO,
  ABOUT_INNOVATION,
  ABOUT_VALUES,
  ABOUT_VISION_MISSION,
} from "@/data/about";

export const metadata = {
  title: "About Us — VeVuild Technologies",
  description:
    "VeVuild Technologies builds intelligent software, connected mobility solutions and digital products for modern businesses.",
  openGraph: {
    title: "About Us — VeVuild Technologies",
    description:
      "VeVuild Technologies builds intelligent software, connected mobility solutions and digital products for modern businesses.",
    type: "website",
    siteName: "VeVuild Technologies",
  },
};

export default function AboutPage() {
  return (
    <main id="main">
      <LogoStage />

      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">{ABOUT_HERO.kicker}</p>
          <h1>{ABOUT_HERO.title}</h1>
          <p className="page-lead">{ABOUT_HERO.lead}</p>
        </div>
      </section>

      <section className="sec-surface" aria-labelledby="company-intro">
        <div className="wrap intro-grid reveal">
          <div>
            <p className="kicker">{ABOUT_COMPANY_INTRO.kicker}</p>
            <h2 id="company-intro">{ABOUT_COMPANY_INTRO.title}</h2>
          </div>
          <div className="intro-body">
            {ABOUT_COMPANY_INTRO.paragraphs.map((text, idx) => (
              <p
                key={idx}
                style={idx > 0 ? { marginTop: "16px" } : undefined}
              >
                {text}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="sec-dark" aria-labelledby="vision-mission">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="kicker">{ABOUT_VISION_MISSION.kicker}</p>
              <h2 id="vision-mission">{ABOUT_VISION_MISSION.title}</h2>
            </div>
          </div>

          <div className="split-2 reveal">
            {ABOUT_VISION_MISSION.items.map((item) => (
              <article key={item.kicker} className="panel">
                <p className="kicker">{item.kicker}</p>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec-light" aria-labelledby="innovation-title">
        <div className="wrap intro-grid reveal">
          <div>
            <p className="kicker">{ABOUT_INNOVATION.kicker}</p>
            <h2 id="innovation-title">{ABOUT_INNOVATION.title}</h2>
          </div>
          <div
            style={{
              fontSize: "19px",
              color: "var(--ink-muted)",
              display: "grid",
              gap: "16px",
            }}
          >
            {ABOUT_INNOVATION.paragraphs.map((text, idx) => (
              <p key={idx}>{text}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="sec-dark" aria-labelledby="values-title">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="kicker">{ABOUT_VALUES.kicker}</p>
              <h2 id="values-title">{ABOUT_VALUES.title}</h2>
            </div>
          </div>

          <div className="values-grid reveal">
            {ABOUT_VALUES.items.map((val) => (
              <article key={val.num} className="value-card">
                <p className="card-num">{val.num}</p>
                <h3>{val.title}</h3>
                <p>{val.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBand {...ABOUT_CTA} />
    </main>
  );
}
