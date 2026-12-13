import HeroScene from "@/components/HeroScene";
import CtaBand from "@/components/CtaBand";
import {
  HOME_CAPABILITIES,
  HOME_CTA,
  HOME_INTRO,
  HOME_PRODUCTS,
  HOME_SECTORS,
  HOME_WHY,
} from "@/data/home";

export const metadata = {
  title: "VeVuild Technologies — Software, AI & Connected Mobility",
  description:
    "Intelligent software, AI, IoT and connected mobility solutions for modern businesses.",
  openGraph: {
    title: "VeVuild Technologies — Software, AI & Connected Mobility",
    description:
      "Intelligent software, AI, IoT and connected mobility solutions for modern businesses.",
    type: "website",
    siteName: "VeVuild Technologies",
  },
};

export default function HomePage() {
  return (
    <main id="main">
      <HeroScene />

      <section className="sec-dark" aria-labelledby="intro-title">
        <div className="wrap intro-grid reveal">
          <div>
            <p className="kicker">{HOME_INTRO.kicker}</p>
            <h2 id="intro-title">{HOME_INTRO.title}</h2>
          </div>
          <p className="intro-body">{HOME_INTRO.body}</p>
        </div>
      </section>

      <section className="sec-surface" aria-labelledby="cap-title">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="kicker">{HOME_CAPABILITIES.kicker}</p>
              <h2 id="cap-title">{HOME_CAPABILITIES.title}</h2>
            </div>
            <a className="btn-sec" href={HOME_CAPABILITIES.action.href}>
              {HOME_CAPABILITIES.action.label}
            </a>
          </div>

          <div className="cards-grid reveal">
            {HOME_CAPABILITIES.items.map((item) => (
              <a key={item.num} className="card" href={item.href}>
                <div>
                  <p className="card-num">{item.num}</p>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
                <span className="card-arrow">Explore capability &rarr;</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="sec-light" aria-labelledby="prod-title">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="kicker">{HOME_PRODUCTS.kicker}</p>
              <h2 id="prod-title">{HOME_PRODUCTS.title}</h2>
            </div>
            <a className="btn-dark" href={HOME_PRODUCTS.action.href}>
              {HOME_PRODUCTS.action.label}
            </a>
          </div>

          <div className="cards-grid light reveal">
            {HOME_PRODUCTS.items.map((item) => (
              <a key={item.num} className="card" href={item.href}>
                <div>
                  <p className="card-num">{item.num}</p>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
                <span className="card-arrow">See product overview &rarr;</span>
              </a>
            ))}
          </div>
          {HOME_PRODUCTS.placeholderNote && (
            <p className="placeholder-note">{HOME_PRODUCTS.placeholderNote}</p>
          )}
        </div>
      </section>

      <section className="why-band" aria-labelledby="why-title">
        <div className="wrap">
          <div className="reveal">
            <p className="kicker">{HOME_WHY.kicker}</p>
            <h2 id="why-title">{HOME_WHY.title}</h2>
            <p className="why-lead">{HOME_WHY.lead}</p>
          </div>

          <div className="why-grid reveal">
            {HOME_WHY.items.map((item) => (
              <article key={item.title} className="why-item">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec-dark" aria-labelledby="ind-title">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="kicker">{HOME_SECTORS.kicker}</p>
              <h2 id="ind-title">{HOME_SECTORS.title}</h2>
            </div>
            <a className="btn-sec" href={HOME_SECTORS.action.href}>
              {HOME_SECTORS.action.label}
            </a>
          </div>

          <div className="chips-row reveal" aria-label="Target sectors">
            {HOME_SECTORS.chips.map((label) => (
              <a key={label} className="chip-link" href="/industries">
                {label}
              </a>
            ))}
          </div>
          {HOME_SECTORS.placeholderNote && (
            <p className="placeholder-note">{HOME_SECTORS.placeholderNote}</p>
          )}
        </div>
      </section>

      <CtaBand {...HOME_CTA} />
    </main>
  );
}
