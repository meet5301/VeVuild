import LogoStage from "@/components/LogoStage";
import LegalToc from "@/components/LegalToc";
import { TERMS_DATA } from "@/data/legal";

export const metadata = {
  title: "Terms of Use — VeVuild Technologies",
  description: "Terms of Use for VeVuild Technologies.",
  openGraph: {
    title: "Terms of Use — VeVuild Technologies",
    description: "Terms of Use for VeVuild Technologies.",
    type: "website",
    siteName: "VeVuild Technologies",
  },
};

export default function TermsPage() {
  return (
    <main id="main">
      <LogoStage />

      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">{TERMS_DATA.kicker}</p>
          <h1>{TERMS_DATA.title}</h1>
          <p className="page-lead">{TERMS_DATA.lead}</p>
        </div>
      </section>

      <section className="sec-dark" aria-label={TERMS_DATA.ariaLabel}>
        <div className="wrap legal-layout">
          <LegalToc sections={TERMS_DATA.sections} />

          <div className="legal-body">
            {TERMS_DATA.sections.map((sec) => (
              <article key={sec.id} className="legal-section" id={sec.id}>
                <h2>{sec.heading}</h2>
                <p>{sec.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
