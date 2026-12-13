import LogoStage from "@/components/LogoStage";
import CtaBand from "@/components/CtaBand";
import {
  PRODUCTS_CTA,
  PRODUCTS_HERO,
  PRODUCTS_SHOWCASE,
} from "@/data/products";

export const metadata = {
  title: "Products & Solutions — VeVuild Technologies",
  description:
    "Connected vehicle and vision technology from VeVuild Technologies: VeVuild Connect, VeVuild Vision, and Custom Solutions.",
  openGraph: {
    title: "Products & Solutions — VeVuild Technologies",
    description:
      "Connected vehicle and vision technology from VeVuild Technologies: VeVuild Connect, VeVuild Vision, and Custom Solutions.",
    type: "website",
    siteName: "VeVuild Technologies",
  },
};

export default function ProductsPage() {
  return (
    <main id="main">
      <LogoStage />

      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">{PRODUCTS_HERO.kicker}</p>
          <h1>{PRODUCTS_HERO.title}</h1>
          <p className="page-lead">{PRODUCTS_HERO.lead}</p>
        </div>
      </section>

      <section className="sec-dark" aria-labelledby="showcase-title">
        <div className="wrap">
          <div className="sec-head reveal">
            <div>
              <p className="kicker">{PRODUCTS_SHOWCASE.kicker}</p>
              <h2 id="showcase-title">{PRODUCTS_SHOWCASE.title}</h2>
            </div>
          </div>

          <div className="products-grid reveal">
            {PRODUCTS_SHOWCASE.items.map((product) => (
              <article key={product.num} className="product-card">
                <div>
                  <p className="card-num">{product.num}</p>
                  <h2>{product.title}</h2>
                  <p>{product.description}</p>
                  <ul className="feature-list">
                    {product.features.map((feat) => (
                      <li key={feat}>{feat}</li>
                    ))}
                  </ul>
                </div>
                <a className="btn-sec" href="/contact">
                  {product.actionLabel}
                </a>
              </article>
            ))}
          </div>

          {PRODUCTS_SHOWCASE.placeholderNote && (
            <p className="placeholder-note">
              {PRODUCTS_SHOWCASE.placeholderNote}
            </p>
          )}
        </div>
      </section>

      <CtaBand {...PRODUCTS_CTA} />
    </main>
  );
}
