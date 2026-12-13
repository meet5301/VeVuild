import LogoStage from "@/components/LogoStage";
import ArticlesGrid from "@/components/ArticlesGrid";
import CtaBand from "@/components/CtaBand";
import {
  INSIGHTS_CTA,
  INSIGHTS_HERO,
  INSIGHTS_INDEX,
} from "@/data/insights";

export const metadata = {
  title: "Insights — VeVuild Technologies",
  description:
    "Technology articles, AI engineering perspectives, and company updates from VeVuild Technologies.",
  openGraph: {
    title: "Insights — VeVuild Technologies",
    description:
      "Technology articles, AI engineering perspectives, and company updates from VeVuild Technologies.",
    type: "website",
    siteName: "VeVuild Technologies",
  },
};

export default function InsightsPage() {
  return (
    <main id="main">
      <LogoStage />

      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">{INSIGHTS_HERO.kicker}</p>
          <h1>{INSIGHTS_HERO.title}</h1>
          <p className="page-lead">{INSIGHTS_HERO.lead}</p>
        </div>
      </section>

      <section className="sec-dark" aria-labelledby="articles-title">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="kicker">{INSIGHTS_INDEX.kicker}</p>
              <h2 id="articles-title">{INSIGHTS_INDEX.title}</h2>
            </div>
          </div>

          <ArticlesGrid />

          <p className="placeholder-note">{INSIGHTS_INDEX.placeholderNote}</p>
        </div>
      </section>

      <CtaBand {...INSIGHTS_CTA} />
    </main>
  );
}
