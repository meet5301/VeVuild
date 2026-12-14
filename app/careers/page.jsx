import LogoStage from "@/components/LogoStage";
import RoleList from "@/components/RoleList";
import CareersForm from "@/components/CareersForm";
import {
  CAREER_ROLES,
  CAREERS_HERO,
  CAREERS_OPENINGS,
  CAREERS_PROCESS,
  CAREERS_TRACKS,
} from "@/data/careers";

export const metadata = {
  title: "Careers — VeVuild Technologies",
  description:
    "Explore internship and full-time engineering roles at VeVuild Technologies and submit your application online.",
  openGraph: {
    title: "Careers — VeVuild Technologies",
    description:
      "Explore internship and full-time engineering roles at VeVuild Technologies and submit your application online.",
    type: "website",
    siteName: "VeVuild Technologies",
  },
};

export default function CareersPage() {
  return (
    <main id="main">
      <LogoStage />

      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">{CAREERS_HERO.kicker}</p>
          <h1>{CAREERS_HERO.title}</h1>
          <p className="page-lead">{CAREERS_HERO.lead}</p>
        </div>
      </section>

      <section className="sec-surface" aria-labelledby="tracks-title">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="kicker">{CAREERS_TRACKS.kicker}</p>
              <h2 id="tracks-title">{CAREERS_TRACKS.title}</h2>
            </div>
          </div>

          <div className="split-2 reveal">
            {CAREERS_TRACKS.items.map((track) => (
              <article key={track.kicker} className="panel">
                <p className="kicker">{track.kicker}</p>
                <h3>{track.title}</h3>
                <p>{track.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec-dark" aria-labelledby="openings-title">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="kicker">{CAREERS_OPENINGS.kicker}</p>
              <h2 id="openings-title">{CAREERS_OPENINGS.title}</h2>
            </div>
          </div>

          <RoleList />

          <p className="placeholder-note">{CAREERS_OPENINGS.placeholderNote}</p>
        </div>
      </section>

      <section className="sec-surface" aria-labelledby="process-title">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="kicker">{CAREERS_PROCESS.kicker}</p>
              <h2 id="process-title">{CAREERS_PROCESS.title}</h2>
            </div>
          </div>

          <div className="process-grid reveal">
            {CAREERS_PROCESS.steps.map((step) => (
              <article key={step.num} className="process-step">
                <p className="card-num">{step.num}</p>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec-dark" id="apply" aria-labelledby="apply-title">
        <div className="wrap">
          <CareersForm roleTitles={CAREER_ROLES.map((r) => r.title)} />
        </div>
      </section>
    </main>
  );
}
