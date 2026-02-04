import { useState } from "react";
import api from "../api/api";
import bgImage from "../assets/leaves-bg.png";
import "../styles/FarmerRegister.css";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../auth/firebase";
import { useNavigate } from "react-router-dom";
import { setAuthToken } from "../api/api";

export default function FarmerRegister() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    name: "",
    phone: "",
    village: "",
    taluka: "",
    district: "",
    state: "",
    primaryCrop: "",
    secondaryCrop: "",
    landSize: "",
    irrigationType: "",
    soilType: "",
    aadhaarNumber: ""
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/user/register/farmer", form);

      // auto-login after registration
      await signInWithEmailAndPassword(auth, form.email, form.password);
      const currentUser = auth.currentUser;
      const token = await currentUser.getIdToken();
      const tokenResult = await currentUser.getIdTokenResult();
      const role = tokenResult.claims.role || res.data.role;

      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      setAuthToken(token);

      navigate("/farmer");
    } catch (err) {
      alert(err.response?.data?.error || "Registration failed");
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
        <h1>Farmer Registration</h1>

        <p className="subtitle">
          Register as a farmer in Green Grow Smart Agriculture Management System
          to manage crops, land details, and connect with buyers.
        </p>

        {/* SCROLLABLE FORM */}
        <form className="register-form" onSubmit={handleSubmit}>
          {Object.entries(form).map(([key, value]) => (
            <div className="field" key={key}>
              <label>{key.replace(/([A-Z])/g, " $1")}</label>
              <input
                type={
                  key === "password"
                    ? "password"
                    : key === "aadhaarNumber"
                    ? "number"
                    : "text"
                }
                name={key}
                value={value}
                onChange={handleChange}
                required={key !== "secondaryCrop"}
              />
            </div>
          ))}

          <button type="submit" className="register-btn">
            Register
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
