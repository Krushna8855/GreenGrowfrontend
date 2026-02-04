import { useState } from "react";
import api, { setAuthToken } from "../api/api";
import { auth } from "../auth/firebase";

export default function AddMarketRateCard() {
  const [form, setForm] = useState({
    crop: "",
    price: "",
    market: "",
    state: "",
    unit: "quintal"
  });

  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resolvingRole, setResolvingRole] = useState(false);
  const [resolveInfo, setResolveInfo] = useState("");

  const role = localStorage.getItem("role") || null;
  const isBuyer = role === "buyer";

  // Remove card entirely for non-buyers (farmers should not see the add card)
  if (!isBuyer) return null;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Helper: force refresh token and ask server for role (/login)
  const confirmServerRole = async () => {
    setResolvingRole(true);
    setResolveInfo("Refreshing token & confirming role with server...");

    try {
      const user = auth.currentUser;
      if (!user) {
        setResolveInfo("");
        setResolvingRole(false);
        setError("Not signed in. Please login again.");
        return null;
      }

      // force refresh token
      const freshToken = await user.getIdToken(true);
      // set token for api client
      setAuthToken(freshToken);
      localStorage.setItem("token", freshToken);

      // call server login endpoint which returns role (server reads admin sdk)
      const res = await api.get("/login");
      const serverRole = res.data?.role || null;

      if (serverRole) {
        // persist server role locally so UI reflects authoritative state
        localStorage.setItem("role", serverRole);
        setResolveInfo(`Confirmed role: ${serverRole}`);
      } else {
        setResolveInfo("Server did not report a role yet.");
      }

      return serverRole;
    } catch (err) {
      console.error("confirmServerRole error:", err);
      setError("Failed to confirm role with server");
      return null;
    } finally {
      setResolvingRole(false);
      setTimeout(() => setResolveInfo(""), 1500);
    }
  };

  const submitRate = async () => {
    setMsg("");
    setError("");

    // If local role isn't buyer, attempt to confirm with server first
    if (!isBuyer) {
      const serverRole = await confirmServerRole();
      if (!serverRole || serverRole !== "buyer") {
        setError("Only buyers can add market rates. If you believe this is an error, try 'Resolve role' or contact admin.");
        return;
      }
    }

    try {
      setSubmitting(true);

      // Ensure token is fresh before submit
      try {
        const user = auth.currentUser;
        if (user) {
          const freshToken = await user.getIdToken(true);
          setAuthToken(freshToken);
          localStorage.setItem("token", freshToken);
        }
      } catch (e) {
        console.warn("Failed to refresh token before submitting rate", e);
      }

      await api.post("/rates", {
        ...form,
        crop: form.crop.toLowerCase() // 🔥 important for consistency
      });

      setMsg("Market rate added successfully");
      setForm({
        crop: "",
        price: "",
        market: "",
        state: "",
        unit: "quintal"
      });

    } catch (err) {
      if (err.response?.status === 403) {
        // Server rejected — try to confirm role and retry once if it becomes buyer
        setError(err.response?.data?.error || "Only buyers can add market rates");

        // Retry flow: attempt confirm role from server and retry once
        try {
          const serverRole = await confirmServerRole();
          if (serverRole === "buyer") {
            // refresh token and retry
            const user = auth.currentUser;
            if (user) {
              const freshToken = await user.getIdToken(true);
              setAuthToken(freshToken);
              localStorage.setItem("token", freshToken);
            }

            // retry POST
            await api.post("/rates", {
              ...form,
              crop: form.crop.toLowerCase()
            });

            setMsg("Market rate added successfully");
            setForm({ crop: "", price: "", market: "", state: "", unit: "quintal" });
            setError("");
          }
        } catch (retryErr) {
          console.warn("Retry after confirming role failed", retryErr);
        }
      } else {
        setError(err.response?.data?.error || "Failed to add rate");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card" role="region" aria-label="Add market rate">
      <h3>Add Market Rate</h3>

      <label htmlFor="crop">Crop</label>
      <input
        id="crop"
        name="crop"
        placeholder="e.g., Cotton"
        value={form.crop}
        onChange={handleChange}
      />

      <div className="card-controls" style={{ marginTop: 8 }}>
        <div>
          <label htmlFor="price">Price (₹)</label>
          <input
            id="price"
            name="price"
            placeholder="e.g., 2000"
            value={form.price}
            onChange={handleChange}
          />
        </div>

        <div>
          <label htmlFor="market">Market</label>
          <input
            id="market"
            name="market"
            placeholder="e.g., APMC Pune"
            value={form.market}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="card-controls" style={{ marginTop: 8 }}>
        <div style={{ flex: 1 }}>
          <label htmlFor="state">State</label>
          <input
            id="state"
            name="state"
            placeholder="e.g., Maharashtra"
            value={form.state}
            onChange={handleChange}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button className="btn" onClick={submitRate} disabled={submitting} aria-busy={submitting}>
            {submitting ? "Adding..." : "Add Rate"}
          </button>
        </div>
      </div>

      {resolveInfo && <p className="muted" style={{ marginTop: 8 }}>{resolveInfo}</p>}
      {msg && <p className="muted" style={{ marginTop: 8 }}>{msg}</p>}
      {error && (
        <p className="error" style={{ marginTop: 8 }}>{error}</p>
      )}
    </div>
  );
}
