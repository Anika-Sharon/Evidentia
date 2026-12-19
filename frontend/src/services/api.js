import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8000/api",
  timeout: 120000,
});

export const checkBackendHealth = async () => {
  const response = await api.get("/health");
  return response.data;
};

export default api;