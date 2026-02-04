import "../styles/Footer.css";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="left">Green Grow © {new Date().getFullYear()}</div>
        <div className="right">
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <a href="/login">Login</a>
        </div>
      </div>
    </footer>
  );
}