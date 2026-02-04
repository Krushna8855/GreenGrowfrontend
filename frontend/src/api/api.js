import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000", // backend base URL
});

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common["Authorization"];
  }
};

// Apply token from localStorage (if any) when module loads
const storedToken = localStorage.getItem("token");
if (storedToken) {
  setAuthToken(storedToken);
}

// Response interceptor: refresh token on 401 once and retry
import { auth } from "../auth/firebase";

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const user = auth.currentUser;
        if (user) {
          const freshToken = await user.getIdToken(true); // force refresh
          setAuthToken(freshToken);
          localStorage.setItem("token", freshToken);
          originalRequest.headers["Authorization"] = `Bearer ${freshToken}`;
          return api(originalRequest);
        }
      } catch (e) {
        // ignore and fall through to reject
      }
    }
    return Promise.reject(error);
  }
);

export default api;
