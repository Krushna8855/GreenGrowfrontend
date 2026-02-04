import { useNavigate, NavLink } from "react-router-dom";
import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../auth/firebase";
import api, { setAuthToken } from "../api/api";
import "../styles/Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();
  const [role, setRole] = useState(localStorage.getItem("role") || null);

  useEffect(() => {
    const onStorage = () => setRole(localStorage.getItem("role"));
    window.addEventListener("storage", onStorage);

    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        // Try to pick role from token claims first
        user.getIdTokenResult().then(async (tr) => {
          if (tr.claims?.role) {
            setRole(tr.claims.role);
            localStorage.setItem("role", tr.claims.role);
            return;
          }

          // If claim missing, force refresh & ask server (/login) once
          try {
            const fresh = await user.getIdToken(true);
            setAuthToken(fresh);
            localStorage.setItem("token", fresh);
            const res = await api.get("/login");
            const serverRole = res.data?.role || null;
            if (serverRole) {
              setRole(serverRole);
              localStorage.setItem("role", serverRole);
            }
          } catch (e) {
            // ignore - no role yet
          }
        }).catch(() => {});
      } else {
        setRole(null);
      }
    });

    return () => {
      window.removeEventListener("storage", onStorage);
      unsub();
    };
  }, []);

  const handleLogout = async () => {
    await auth.signOut();
    // clear stored auth & role
    setAuthToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setRole(null);
    navigate("/login");
  };

  const dashboardPath =
    role === "farmer" ? "/farmer" : role === "buyer" ? "/buyer" : role === "admin" ? "/admin" : "/";

  return (
    <nav className="navbar">
      {/* LEFT LOGO */}
      <div className="navbar-left">
        <span className="logo">Green Grow</span>
        {role && <span className="role-badge">{role}</span>}
      </div>

      {/* RIGHT LINKS */}
      <div className="navbar-right">
        {role ? (
          <>
            <NavLink to={dashboardPath} className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Dashboard</NavLink>
            <NavLink to="/profile" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Profile</NavLink>
            <span className="nav-email">{auth.currentUser?.email}</span>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Login</NavLink>
            <NavLink to="/farmer-register" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Farmer Register</NavLink>
            <NavLink to="/buyer-register" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Buyer Register</NavLink>
          </>
        )}
      </div>
    </nav>
  );
}
