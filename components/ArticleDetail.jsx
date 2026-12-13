"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { INSIGHT_ARTICLES } from "@/data/insights";

const ARTICLE_ID_RE = /^[a-z0-9-]{1,80}$/;

export default function ArticleDetail() {
  const searchParams = useSearchParams();
  const rawId = searchParams.get("id");
  const safeId =
    typeof rawId === "string" && ARTICLE_ID_RE.test(rawId) ? rawId : "";
  const article =
    (safeId && INSIGHT_ARTICLES.find((a) => a.id === safeId)) ||
    INSIGHT_ARTICLES[0];

  useEffect(() => {
    document.title = `${article.title} — VeVuild Technologies`;
  }, [article.title]);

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
