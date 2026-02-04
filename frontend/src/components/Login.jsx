import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../auth/firebase";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import bgImage from "../assets/leaves-bg.png";
import googleIcon from "../assets/google.png";
import "../styles/Login.css";
import { setAuthToken } from "../api/api";
import api from "../api/api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState("");
  const [resolvingRole, setResolvingRole] = useState(false);
  const [roleAttempts, setRoleAttempts] = useState(0);
  const [roleError, setRoleError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role) {
      if (role === "farmer") navigate("/farmer");
      else if (role === "buyer") navigate("/buyer");
      else if (role === "admin") navigate("/admin");
    }
  }, []);

  const handleLogin = async () => {
    if (!email || !password) return alert("Enter email & password");

    setLoading(true);
    try {
      const userCred = await signInWithEmailAndPassword(auth, email, password);

      // try to get role from token, with immediate forced refresh before server call
      let token = await userCred.user.getIdToken();
      let tokenResult = await userCred.user.getIdTokenResult();
      let role = tokenResult.claims.role;

      // If role missing in token, do up to 2 token-refresh attempts with short delays
      if (!role) {
        setResolvingRole(true);
        setRoleAttempts(0);
        for (let i = 0; i < 2 && !role; i++) {
          setRoleAttempts(i + 1);
          try {
            await userCred.user.getIdToken(true);
            token = await userCred.user.getIdToken();
            tokenResult = await userCred.user.getIdTokenResult();
            role = tokenResult.claims.role;
            if (role) break;
          } catch (e) {
            console.error("Login: token refresh attempt failed", e);
          }
          // small delay to allow claims propagation
          await new Promise((r) => setTimeout(r, 600));
        }
      }

      // If still missing, call /login/claims (server reads Admin SDK) with 1–2 retries
      if (!role) {
        for (let i = 0; i < 2 && !role; i++) {
          setRoleAttempts((prev) => prev + 1);
          try {
            // Force a token refresh before calling server to increase chance claims are available
            await userCred.user.getIdToken(true);
            token = await userCred.user.getIdToken();
            const res = await api.get("/login/claims");
            role = res.data?.role || null;
            if (role) {
              // if server reports role, refresh token once more
              await userCred.user.getIdToken(true);
              token = await userCred.user.getIdToken();
              tokenResult = await userCred.user.getIdTokenResult();
              break;
            }
          } catch (e) {
            console.error("Login: /login/claims attempt failed", e);
          }
          await new Promise((r) => setTimeout(r, 700));
        }
      }

      setResolvingRole(false);

      if (!role) {
        // No blocking alert: show inline message; in DEV we can continue to farmer dashboard
        setRoleError("Role not assigned yet. Continuing to Farmer Dashboard in dev mode.");

        if (import.meta.env.DEV) {
          const devRole = selectedRole || 'farmer';
          // persist role (warning: server will still enforce permissions)
          localStorage.setItem("role", devRole);
          localStorage.setItem("token", token);
          setAuthToken(token);
          console.info(`DEV fallback: continuing as '${devRole}'. Backend still enforces permissions.`);
          if (devRole === "farmer") navigate("/farmer");
          else if (devRole === "buyer") navigate("/buyer");
          else if (devRole === "admin") navigate("/admin");
          return;
        }

        // ensure we don't leave a token set without a role in production
        setAuthToken(null);
        await auth.signOut();
        return;
      }

      // persist role & token and configure API headers
      localStorage.setItem("role", role);
      localStorage.setItem("token", token);
      setAuthToken(token);

      if (role === "farmer") navigate("/farmer");
      else if (role === "buyer") navigate("/buyer");
      else if (role === "admin") navigate("/admin");
      else alert("Unknown role");

    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="bg left" style={{ backgroundImage: `url(${bgImage})` }} />

      <div className="login-card">
        <div className="brand">Green Grow</div>

        <h1>Welcome Back</h1>

        <button className="google-btn" disabled>
          <img src={googleIcon} alt="google" />
          Login with Google
        </button>

        <label>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {import.meta.env.DEV && (
          <>
            <label>Dev role override (DEV only)</label>
            <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)}>
              <option value="">— choose role —</option>
              <option value="farmer">farmer</option>
              <option value="buyer">buyer</option>
              <option value="admin">admin</option>
            </select>
            <p style={{ fontSize: 12, color: "#666", marginTop: 6 }}>
              DEV only: select a role to bypass claim delay for local testing. Backend will still enforce permissions.
            </p>
          </>
        )}

        <button className="login-btn" onClick={handleLogin} disabled={loading || resolvingRole}>
          {loading ? "Logging in..." : resolvingRole ? `Resolving role (${roleAttempts})...` : "Login"}
        </button>

        {roleError && <p className="error" style={{ marginTop: 8 }}>{roleError} <button className="link-btn" onClick={async () => { setRoleError(""); setResolvingRole(true); setRoleAttempts(0); await handleLogin(); }} style={{ marginLeft: 8 }}>Try again</button></p>}
        

        <p className="register">
          Don’t have an account? <Link to="/farmer-register">Register</Link>
        </p>
      </div>

      <div className="bg right" style={{ backgroundImage: `url(${bgImage})` }} />
    </div>
  );
}
