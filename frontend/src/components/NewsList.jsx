import { useEffect, useState } from "react";
import api from "../api/api";

export default function NewsList() {
  const [news, setNews] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/news");
        setNews(res.data);
      } catch (err) {
        console.error(err);
        setNews([]);
        setError(err.response?.data?.error || "Failed to load news");
      }
    })();
  }, []);

  return (
    <div className="card" aria-label="Agriculture news">
      <h3>Agriculture News</h3>

      {error && <p className="error" role="alert">{error}</p>}

      {news.length === 0 && !error && (
        <p className="muted">No news available right now. Check back later.</p>
      )}

      <ul style={{ listStyle: 'none', padding: 0, marginTop: 8 }}>
        {news.map((n, i) => (
          <li key={i} style={{ marginBottom: 8 }}>
            <a className="news-item" href={n.url} target="_blank" rel="noopener noreferrer">
              <strong style={{ color: 'white' }}>{n.title}</strong>
              {n.source && <span className="source">{n.source}</span>}
              {n.description && <div className="muted" style={{ fontSize: 13 }}>{n.description}</div>}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
