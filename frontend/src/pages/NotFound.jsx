import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div style={{ padding: 48, textAlign: "center" }}>
      <h1>404 — Page Not Found</h1>
      <p>The page you were looking for doesn't exist or has been moved.</p>
      <p>
        <Link to="/">Return home</Link>
      </p>
    </div>
  );
}