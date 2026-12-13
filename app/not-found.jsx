import LogoStage from "@/components/LogoStage";
import { NOT_FOUND_DATA } from "@/data/legal";

export const metadata = {
  title: "Page Not Found — VeVuild Technologies",
  description:
    "The page you requested could not be found on VeVuild Technologies.",
  openGraph: {
    title: "Page Not Found — VeVuild Technologies",
    description:
      "The page you requested could not be found on VeVuild Technologies.",
    type: "website",
    siteName: "VeVuild Technologies",
  },
};

export default function NotFound() {
  return (
    <main id="main">
      <LogoStage />

      <section className="not-found">
        <div className="wrap">
          <p className="not-found-code" aria-hidden="true">
            {NOT_FOUND_DATA.code}
          </p>
          <p className="kicker">{NOT_FOUND_DATA.kicker}</p>
          <h1>{NOT_FOUND_DATA.title}</h1>
          <p className="page-lead">{NOT_FOUND_DATA.lead}</p>
          <div className="b0-actions">
            <a className="btn" href={NOT_FOUND_DATA.primaryAction.href}>
              {NOT_FOUND_DATA.primaryAction.label}
            </a>
            <a className="btn-sec" href={NOT_FOUND_DATA.secondaryAction.href}>
              {NOT_FOUND_DATA.secondaryAction.label}
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
