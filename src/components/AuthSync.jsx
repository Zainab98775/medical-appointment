import { useEffect } from "react";
import { useSelector } from "react-redux";
import api from "../services/api"; // adjust if your api file is elsewhere

// AuthSync ensures axios/localStorage are populated from Redux token immediately
export default function AuthSync() {
  const token = useSelector((state) => state.auth?.token);

  useEffect(() => {
    if (token) {
      // set axios default so in-flight/mounted components send Authorization
      api.defaults.headers.common.Authorization = `Bearer ${token}`;

      // persist token for full-page reloads
      try {
        localStorage.setItem("token", token);
      } catch (e) {
        // ignore storage errors
      }
    } else {
      // remove header when logged out
      delete api.defaults.headers.common.Authorization;
    }
  }, [token]);

  return null;
}