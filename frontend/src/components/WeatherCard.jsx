import { useState } from "react";
import api from "../api/api";

export default function WeatherCard() {
  const [place, setPlace] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchWeather = async () => {
    if (!place) return setError("Please enter a place");
    setLoading(true);
    setError("");

    try {
      const res = await api.get(`/weather?place=${encodeURIComponent(place)}`);
      setData(res.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to fetch weather");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

 return (
  <div className="card" aria-label="Weather">
    <h3>Weather</h3>

    <div className="card-controls">
      <input
        placeholder="Enter place"
        value={place}
        onChange={e => setPlace(e.target.value)}
      />
      <button className="btn" onClick={fetchWeather} disabled={loading || !place}>
        {loading ? 'Checking…' : 'Check'}
      </button>
    </div>

    {error && <p className="error" style={{ marginTop: 8 }}>{error}</p>}

    {data && (
      <div className="result-box" style={{ marginTop: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{data.place}, {data.state}</div>
            <div className="small-muted">{data.description || ''}</div>
          </div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{data.temperature}°C</div>
        </div>
      </div>
    )}
  </div>
);

}
