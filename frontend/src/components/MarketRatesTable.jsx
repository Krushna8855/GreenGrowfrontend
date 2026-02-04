import { useEffect, useState } from "react";
import api from "../api/api";

function formatDate(createdAt) {
  if (!createdAt) return "—";
  // firebase timestamp object
  if (createdAt.seconds) return new Date(createdAt.seconds * 1000);
  // Firestore mock or Date object
  if (createdAt instanceof Date) return createdAt;
  // ISO string
  const d = new Date(createdAt);
  if (!isNaN(d.getTime())) return d;
  return null;
}

export default function MarketRatesTable() {
  const [rates, setRates] = useState([]);
  const [crop, setCrop] = useState("");
  const [loading, setLoading] = useState(false);

  const role = localStorage.getItem("role") || null;
  const isFarmer = role === "farmer";

  useEffect(() => {
    // Load latest rates for buyers/general view
    api.get("/rates").then(res => setRates(res.data)).catch(() => {});
  }, []);

  const searchHistory = async () => {
    if (!crop) return;
    setLoading(true);
    try {
      const res = await api.get(`/rates/history/${crop.toLowerCase()}`);
      setRates(res.data.history || []);
    } catch (err) {
      console.error("Failed to fetch history:", err);
      setRates([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3>{isFarmer ? "Crop Rate History" : "Latest Market Rates"}</h3>

      {isFarmer && (
        <div style={{ marginBottom: 12 }}>
          <input placeholder="Crop name (e.g. wheat)" value={crop} onChange={(e) => setCrop(e.target.value)} />
          <button onClick={searchHistory} disabled={loading} style={{ marginLeft: 8 }}>{loading ? 'Loading...' : 'Search'}</button>
        </div>
      )}

      {rates.length === 0 ? (
        <div style={{ padding: 12, color: 'var(--muted)' }}>No rates found.</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Crop</th>
              <th>Market</th>
              <th>State</th>
              <th>Price (₹)</th>
              <th>Unit</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            {rates.map(r => {
              const dt = formatDate(r.createdAt);
              return (
                <tr key={r.id}>
                  <td>{r.crop}</td>
                  <td>{r.market}</td>
                  <td>{r.state}</td>
                  <td>₹{r.price}</td>
                  <td>{r.unit}</td>
                  <td>{dt ? dt.toLocaleDateString() : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
