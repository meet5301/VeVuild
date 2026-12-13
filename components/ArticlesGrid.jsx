import { INSIGHT_ARTICLES } from "@/data/insights";

export default function ArticlesGrid() {
  return (
    <div className="articles-grid reveal" id="articles-grid">
      {INSIGHT_ARTICLES.map((art) => (
        <a
          key={art.id}
          className="article-card"
          href={`/insight-article?id=${encodeURIComponent(art.id)}`}
        >
          <div>
            <div className="role-meta">
              <span className="tag tag-hot">{art.status}</span>
              <span className="tag">{art.category}</span>
            </div>
            <h2>{art.title}</h2>
            <p>{art.summary}</p>
          </div>
          <div>
            <p className="article-meta">
              {art.date} &middot; {art.readTime}
            </p>
            <span className="card-arrow" style={{ marginTop: "10px" }}>
              Read article &rarr;
            </span>
          </div>
        </a>
      ))}
    </div>
  );
}
