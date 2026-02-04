import { Link } from "react-router-dom";
import "../styles/Home.css";

export default function Home() {
  return (
    <div className="home-wrapper">
      <nav className="navbar">
        <div className="logo">Green Grow</div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <Link to="/login" className="nav-login">Login</Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <h1>
            Smart Agriculture,<br />
            Smarter Decisions
          </h1>

          <p>
            Green Grow connects farmers and buyers with real-time market prices,
            weather updates and agricultural insights.
          </p>

          <div className="hero-buttons">
            <Link to="/login" className="btn primary">Login</Link>
            <Link to="/farmer-register" className="btn outline">Farmer Register</Link>
            <Link to="/buyer-register" className="btn outline">Buyer Register</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
