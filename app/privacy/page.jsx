import LogoStage from "@/components/LogoStage";
import LegalToc from "@/components/LegalToc";
import { PRIVACY_DATA } from "@/data/legal";

export const metadata = {
  title: "Privacy Policy — VeVuild Technologies",
  description: "Privacy Policy for VeVuild Technologies.",
  openGraph: {
    title: "Privacy Policy — VeVuild Technologies",
    description: "Privacy Policy for VeVuild Technologies.",
    type: "website",
    siteName: "VeVuild Technologies",
  },
};

export default function PrivacyPage() {
  return (
    <main id="main">
      <LogoStage />

      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">{PRIVACY_DATA.kicker}</p>
          <h1>{PRIVACY_DATA.title}</h1>
          <p className="page-lead">{PRIVACY_DATA.lead}</p>
        </div>
      </section>

      <section className="sec-dark" aria-label={PRIVACY_DATA.ariaLabel}>
        <div className="wrap legal-layout">
          <LegalToc sections={PRIVACY_DATA.sections} />

          <div className="legal-body">
            {PRIVACY_DATA.sections.map((sec) => (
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
