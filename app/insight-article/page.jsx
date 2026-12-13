import { Suspense } from "react";
import LogoStage from "@/components/LogoStage";
import ArticleDetail from "@/components/ArticleDetail";
import CtaBand from "@/components/CtaBand";
import { ARTICLE_CTA, INSIGHT_ARTICLES } from "@/data/insights";

export const metadata = {
  title: "Insight Article — VeVuild Technologies",
  description:
    "Article reader template for VeVuild Technologies Insights and company updates.",
  openGraph: {
    title: "Insight Article — VeVuild Technologies",
    description:
      "Article reader template for VeVuild Technologies Insights and company updates.",
    type: "article",
    siteName: "VeVuild Technologies",
  },
};

function ArticleFallback() {
  const article = INSIGHT_ARTICLES[0];
  return (
    <article id="article-detail">
      <header className="page-hero">
        <div className="wrap article-shell">
          <div className="role-meta" style={{ marginBottom: "18px" }}>
            <a
              className="cap-chip"
              href="/insights"
              style={{ minHeight: "44px" }}
            >
              &larr; Back to Insights
            </a>
            <span className="tag tag-hot" id="article-status">
              {article.status}
            </span>
            <span className="tag" id="article-category">
              {article.category}
            </span>
          </div>
          <h1 id="article-title">{article.title}</h1>
          <p
            className="article-meta"
            id="article-meta"
            style={{ marginTop: "16px" }}
          >
            {article.date} &middot; {article.readTime}
          </p>
          <p className="page-lead" id="article-summary">
            {article.summary}
          </p>
        </div>
      </header>

      <section className="sec-dark">
        <div className="wrap article-shell">
          <div className="article-body" id="article-body">
            {article.sections.map((sec) => (
              <section key={sec.heading}>
                <h2>{sec.heading}</h2>
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </section>
            ))}
          </div>

          <p className="placeholder-note" style={{ marginTop: "36px" }}>
            [PLACEHOLDER: Draft article template — publish only
            Founder-approved content.]
          </p>
        </div>
      </section>
    </article>
  );
}

export default function InsightArticlePage() {
  return (
    <main id="main">
      <LogoStage />
      <Suspense fallback={<ArticleFallback />}>
        <ArticleDetail />
      </Suspense>
      <CtaBand {...ARTICLE_CTA} />
    </main>
  );
}
