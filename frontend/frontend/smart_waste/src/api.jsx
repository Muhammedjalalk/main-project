import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000/api/",
});

// ✅ Automatically include JWT token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("access"); // ← your login stores it as "access"
  if (token) {
    config.headers.Authorization = `Bearer ${token}`; // ✅ use Bearer, not Token
  }
  return config;
});

export default API;
