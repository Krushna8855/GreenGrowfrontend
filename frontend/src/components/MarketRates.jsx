import { useEffect, useState } from "react";
import api from "../api/api";

export default function MarketRates() {
  const [rates, setRates] = useState([]);

  useEffect(() => {
    api.get("/rates").then(res => setRates(res.data));
  }, []);

  return (
    <div className="card">
      <h3>Market Rates</h3>
      {rates.map(r => (
        <p key={r.id}>
          {r.crop} — ₹{r.price}/{r.unit} ({r.market})
        </p>
      ))}
    </div>
  );
}
