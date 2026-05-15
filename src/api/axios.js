import axios from "axios";

// Cache token to avoid repeated localStorage reads
let cachedToken = null;

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
  withCredentials: false,
  timeout: 10000, // 10 second timeout
});

// Request interceptor: Add auth token
api.interceptors.request.use((config) => {
  // Use cached token when available, fallback to localStorage
  if (!cachedToken) {
    cachedToken = localStorage.getItem("token");
  }
  if (cachedToken) {
    config.headers.Authorization = `Bearer ${cachedToken}`;
  }
  return config;
});

// Response interceptor: Clear cached token on 401 (unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      cachedToken = null; // Clear cache on auth failure
    }
    return Promise.reject(error);
  }
);

// Export token cache clearer for logout
export const clearTokenCache = () => {
  cachedToken = null;
};

export default api;