import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./auth/firebase";
import { setAuthToken } from "./api/api";

// keep API header in sync with Firebase auth state
onAuthStateChanged(auth, async (user) => {
  if (user) {
    const token = await user.getIdToken();
    setAuthToken(token);
    localStorage.setItem("token", token);

    // store role claim (if present)
    try {
      const tokenResult = await user.getIdTokenResult();
      if (tokenResult.claims?.role) {
        localStorage.setItem("role", tokenResult.claims.role);
      }
    } catch (e) {
      // ignore
    }
  } else {
    setAuthToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("role");
  }
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
