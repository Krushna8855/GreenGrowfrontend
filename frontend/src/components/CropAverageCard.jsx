import { useState } from "react";
import api from "../api/api";

export default function CropAverageCard() {
  const [crop, setCrop] = useState("");
  const [avg, setAvg] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchAverage = async () => {
    if (!crop.trim()) return;

    setLoading(true);
    setError("");
    setAvg(null);

    try {
      // normalize to lowercase for server queries
      const cropName = crop.trim().toLowerCase();

      const res = await api.get(`/rates/analytics/average/${cropName}`);

      setAvg(res.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setError("No data found for this crop");
      } else {
        setError("Failed to fetch average price");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3>Average Crop Price</h3>

      <div className="card-controls">
        <input
          placeholder="Enter crop name (e.g. Cotton)"
          value={crop}
          onChange={(e) => setCrop(e.target.value)}
        />
        <button onClick={fetchAverage} disabled={loading}>
          {loading ? "Calculating..." : "Calculate"}
        </button>
      </div>

      {/* RESULT */}
      {avg && (
        <div className="result-box">
          <p>
            <strong>{avg.crop}</strong>
            <br />
            Average Price: <span>₹{avg.averagePrice}</span>
            <br />
            Records: <span>{avg.records}</span>
          </p>
        </div>
      )}

      {/* ERROR */}
      {error && (
        <div className="result-box">
          <p style={{ color: "#ffb4b4" }}>{error}</p>
        </div>
      )}
    </div>
  );
}
