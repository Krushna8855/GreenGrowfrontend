import { useState } from "react";
import api from "../api/api";

export default function CropHistoryTable() {
  const [crop, setCrop] = useState("");
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");

const fetchHistory = async () => {
  if (!crop.trim()) return;

  try {
    setError("");
    setHistory([]);

    const cropName = crop.toLowerCase(); // 🔥 REQUIRED

    const res = await api.get(`/rates/history/${cropName}`);
    setHistory(res.data.history);

  } catch (err) {
    if (err.response?.status === 404) {
      setError("No history found for this crop");
    } else {
      setError("Failed to fetch crop history");
    }
  }
};


  return (
    <div className="card">
      <h3>Crop Price History</h3>

      <div className="card-controls">
        <input
          type="text"
          placeholder="Enter crop name (e.g. Onion)"
          value={crop}
          onChange={(e) => setCrop(e.target.value)}
        />
        <button onClick={fetchHistory}>View History</button>
      </div>

      {error && (
        <p style={{ color: "#fca5a5", fontSize: "13px" }}>
          {error}
        </p>
      )}

      {history.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Market</th>
              <th>Price (₹)</th>
              <th>Unit</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {history.map((h) => (
              <tr key={h.id}>
                <td>{h.market}</td>
                <td>₹{h.price}</td>
                <td>{h.unit}</td>
                <td>
                  {h.createdAt?.seconds
                    ? new Date(h.createdAt.seconds * 1000).toLocaleDateString()
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
