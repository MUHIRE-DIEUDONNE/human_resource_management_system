// src/services/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000",
  withCredentials: true, // 👈 CRITICAL: This passes session cookies to Express
});

export default api;