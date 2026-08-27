import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL || "/api";

const baseUploadUrl = apiUrl.endsWith("/api") ? apiUrl.slice(0, -4) : apiUrl;

export const apiBaseUrl = baseUploadUrl;

const api = axios.create({
  baseURL: apiUrl,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("usuario");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
