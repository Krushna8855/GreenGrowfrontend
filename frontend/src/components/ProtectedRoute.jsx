import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ allowedRoles, children }) {
  const role = localStorage.getItem("role");
  const token = localStorage.getItem("token");

  // Not logged in or no token
  if (!role || !token) {
    localStorage.removeItem("role");
    localStorage.removeItem("token");
    return <Navigate to="/login" replace />;
  }

  // Role not allowed
  if (!allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  // Allowed
  return children;
}
