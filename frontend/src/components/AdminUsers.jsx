import { useEffect, useState } from "react";
import api from "../api/api";
import "../styles/AdminUsers.css";


function PromoteForm({ onPromoted }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const promote = async () => {
    if (!email) return alert("Enter email");
    if (!window.confirm(`Promote ${email} to admin? This action is irreversible.`)) return;
    setLoading(true);
    try {
      await api.post("/user/promote", { email });
      alert("User promoted to admin");
      setEmail("");
      onPromoted();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to promote");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <input placeholder="user email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <button onClick={promote} disabled={loading}>{loading ? "Promoting..." : "Promote to admin"}</button>
    </div>
  );
}

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/user/list");
      setUsers(res.data.users || []);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const updateRole = async (uid, role) => {
    setUpdating(uid);
    try {
      await api.post("/user/role", { uid, role });
      await fetchUsers();
      alert("Role updated successfully");
    } catch (err) {
      alert(err.response?.data?.error || "Failed to update role");
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <h3>User Management</h3>

      {error && <p style={{ color: "#ffb4b4" }}>{error}</p>}

      {loading ? (
        <p>Loading users...</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: 8 }}>Email</th>
              <th style={{ padding: 8 }}>Role</th>
              <th style={{ padding: 8 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.uid} style={{ borderTop: "1px solid #eee" }}>
                <td data-label="Email" style={{ padding: 8 }}>{u.email || u.uid}</td>
                <td data-label="Role" style={{ padding: 8, textAlign: "center" }}>{u.role || "—"}</td>
                <td data-label="Actions" style={{ padding: 8, textAlign: "center" }}>
                  <select defaultValue={u.role || ""} onChange={(e) => updateRole(u.uid, e.target.value)} disabled={updating === u.uid}>
                    <option value="">(none)</option>
                    <option value="farmer">farmer</option>
                    <option value="buyer">buyer</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* DEV promote tool (only visible to admins or for initial bootstrap when no admin exists) */}
      {(() => {
        const myRole = localStorage.getItem('role') || '';
        const hasAdmin = users.some(u => u.role === 'admin');
        const canPromote = myRole === 'admin' || (import.meta.env.DEV && !hasAdmin);
        if (!canPromote) return null;
        return (
          <div style={{ marginTop: 20 }}>
            <h4>Promote user to admin</h4>
            <p style={{ color: '#666', fontSize: 13 }}>This action requires admin privileges.</p>
            <PromoteForm onPromoted={() => fetchUsers()} />
          </div>
        );
      })()}
    </div>
  );
}