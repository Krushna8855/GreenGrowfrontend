import { useState } from "react";
import api from "../api/api";
import bgImage from "../assets/leaves-bg.png";
import "../styles/FarmerRegister.css"; // reuse same CSS

export default function ResetPassword() {
  const [email, setEmail] = useState("");

  const reset = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/reset-password", { email });
      alert(res.data.message);
    } catch (err) {
      alert(err.response?.data?.error || err.message);
    }
  };

  return (
    <div className="register-page">
      {/* LEFT BACKGROUND */}
      <div
        className="bg"
        style={{ backgroundImage: `url(${bgImage})` }}
      ></div>

      {/* CENTER WHITE CARD */}
      <div className="register-card">
        <div className="brand">Green Grow</div>
        <h1>Reset Password</h1>

        <p className="subtitle">
          Enter your registered email address and we’ll send you a password
          reset link.
        </p>

        <form className="register-form" onSubmit={reset}>
          <div className="field">
            <label>Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="register-btn">
            Send Reset Link
          </button>
        </form>
      </div>

      {/* RIGHT BACKGROUND */}
      <div
        className="bg"
        style={{ backgroundImage: `url(${bgImage})` }}
      ></div>
    </div>
  );
}
