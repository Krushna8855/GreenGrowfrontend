import { useEffect, useState } from "react";
import { auth } from "../auth/firebase";
import api, { setAuthToken } from "../api/api";

export default function Profile() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(localStorage.getItem("role") || "");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (auth.currentUser) setEmail(auth.currentUser.email);
  }, []);

  const refreshToken = async () => {
    try {
      if (!auth.currentUser) return setMessage("Not signed in");
      const token = await auth.currentUser.getIdToken(true);
      setAuthToken(token);
      localStorage.setItem("token", token);
      setMessage("Token refreshed");
    } catch (err) {
      setMessage(err.message || "Failed to refresh token");
    }
  };

  const resolveRole = async () => {
    setMessage("");
    try {
      if (!auth.currentUser) return setMessage("Not signed in");
      const token = await auth.currentUser.getIdToken(true);
      setAuthToken(token);
      localStorage.setItem("token", token);

      const res = await api.get('/login');
      const serverRole = res.data?.role || null;
      if (serverRole) {
        localStorage.setItem('role', serverRole);
        setRole(serverRole);
        setMessage(`Role confirmed: ${serverRole}`);
      } else {
        setMessage('Role not assigned yet');
      }
    } catch (err) {
      setMessage(err.message || 'Failed to resolve role');
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Profile</h2>
        <p><strong>Email:</strong> {email || "—"}</p>
        <p><strong>Role:</strong> {role || "—"}</p>

        <div style={{ marginTop: 12 }}>
          <button className="btn" onClick={refreshToken} style={{ marginRight: 8 }}>Refresh token</button>
          <button className="btn" onClick={resolveRole} style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--muted)' }}>Resolve role</button>
          {message && <p style={{ color: "#9fe3b5" }}>{message}</p>}
        </div>
      </div>
    </div>
  );
}