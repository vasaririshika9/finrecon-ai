// FinRecon AI
import axios from "axios";

// Production Render Backend URL (override via VITE_API_URL; trailing slashes stripped)
const RAW_API_URL = import.meta.env.VITE_API_URL || "https://clearledger-kxma.onrender.com";
const API_BASE_URL = RAW_API_URL.trim().replace(/\/+$/, "");

console.info("[FinRecon AI] API Base URL:", API_BASE_URL);
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});

// Prevent accidental double slashes when joining API paths
apiClient.interceptors.request.use((config) => {
  if (config.url) {
    config.url = "/" + config.url.replace(/^\/+/, "");
  }
  return config;
});

// ==========================================
// FALLBACK METRICS
// ==========================================

const fallbackMetrics = {
  total_records: 60,
  exact_matches: 40,
  fuzzy_matches: 8,
  matched_records: 48,
  amount_mismatches: 4,
  date_mismatches: 3,
  missing_records: 3,
  duplicates: 2,
  unresolved_exceptions: 2,
  match_rate: 80.0,
};

// ==========================================
// API FUNCTIONS
// ==========================================

export const api = {
  checkHealth: async () => {
    try {
      const res = await apiClient.get("/health");
      return res.data;
    } catch (error) {
      console.error("Health check error:", error);
      return {
        status: "offline",
        message: "Backend is currently unavailable",
      };
    }
  },

  generateData: async () => {
    try {
      const res = await apiClient.post("/generate-data");
      return res.data;
    } catch (error) {
      console.error("Generate data error:", error);
      return { message: "Unable to connect to backend" };
    }
  },

  getSummary: async () => {
    try {
      const res = await apiClient.get("/summary");
      return { ...res.data, is_fallback: false };
    } catch (error) {
      console.warn(
        `[FinRecon AI] Backend unreachable at ${API_BASE_URL}/summary. Falling back to offline mock metrics.`,
        error?.message || error
      );
      return {
        metrics: fallbackMetrics,
        summary: fallbackMetrics,
        is_fallback: true,
        message: "Offline mock mode: could not reach local backend.",
      };
    }
  },

  runReconciliation: async () => {
    try {
      const res = await apiClient.post("/reconcile");
      return { ...res.data, is_fallback: false };
    } catch (error) {
      console.warn(
        `[FinRecon AI] Backend unreachable at ${API_BASE_URL}/reconcile. Falling back to offline mock metrics.`,
        error?.message || error
      );
      return {
        metrics: fallbackMetrics,
        summary: fallbackMetrics,
        is_fallback: true,
        message: "Offline mock mode: reconciliation ran against fallback metrics.",
      };
    }
  },

  getResults: async () => {
    try {
      const res = await apiClient.get("/results");
      return res.data;
    } catch (error) {
      console.error("Get results error:", error);
      return [];
    }
  },

  getExceptions: async () => {
    try {
      const res = await apiClient.get("/exceptions");
      return res.data;
    } catch (error) {
      console.error("Get exceptions error:", error);
      return [];
    }
  },

  askAI: async (question) => {
    try {
      const res = await apiClient.post("/ask", { question });
      return res.data;
    } catch (error) {
      console.error("AI request error:", error);
      return {
        question,
        answer: "FinRecon AI is temporarily unable to connect to the backend. Please try again shortly.",
        model_used: "offline-fallback",
      };
    }
  },
};

export default api;