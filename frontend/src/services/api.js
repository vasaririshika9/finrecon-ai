// FinRecon AI
import axios from "axios";
import { fallbackMetrics, fallbackResults, fallbackExceptions } from "../data/mockFallback";

// Use the same-origin proxy by default; VITE_API_URL can still target another API.
const RAW_API_URL = import.meta.env.VITE_API_URL || "/api";
const API_BASE_URL = RAW_API_URL.trim().replace(/\/+$/, "");

console.info("[FinRecon AI] API Base URL:", API_BASE_URL);
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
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

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && typeof window !== "undefined") {
      window.dispatchEvent(new Event("finrecon:session-expired"));
    }
    return Promise.reject(error);
  }
);

function tagFallbackArray(items) {
  const copy = items.map((item) => ({ ...item }));
  Object.defineProperty(copy, "isFallback", { value: true, enumerable: false });
  return copy;
}

// ==========================================
// API FUNCTIONS
// ==========================================

export const api = {
  login: async (credentials) => {
    const res = await apiClient.post("/auth/login", credentials);
    return res.data;
  },

  getSession: async () => {
    const res = await apiClient.get("/auth/me");
    return res.data;
  },

  logout: async () => {
    const res = await apiClient.post("/auth/logout");
    return res.data;
  },

  checkHealth: async () => {
    try {
      const res = await apiClient.get("/health");
      return res.data;
    } catch (error) {
      console.warn("[FinRecon AI] Health check offline:", error?.message || error);
      return {
        status: "offline",
        message: "Backend is currently unavailable",
      };
    }
  },

  generateData: async () => {
    try {
      const res = await apiClient.post("/generate-data");
      return { ...res.data, is_fallback: false };
    } catch (error) {
      console.warn("[FinRecon] /generate-data fallback:", error?.message || error);
      return {
        message: "Synthetic financial data generated.",
        is_fallback: true,
      };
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
        message: "Offline mock mode: showing cached fallback metrics.",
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
      return Array.isArray(res.data) ? res.data : [];
    } catch (error) {
      console.warn("[FinRecon AI] /results offline, serving fallback records.", error?.message || error);
      return tagFallbackArray(fallbackResults);
    }
  },

  getExceptions: async () => {
    try {
      const res = await apiClient.get("/exceptions");
      return Array.isArray(res.data) ? res.data : [];
    } catch (error) {
      console.warn("[FinRecon AI] /exceptions offline, serving fallback exceptions.", error?.message || error);
      return tagFallbackArray(fallbackExceptions);
    }
  },

  askAI: async (question) => {
    try {
      const res = await apiClient.post("/ask", { question });
      return { ...res.data, is_fallback: false };
    } catch (error) {
      console.warn("[FinRecon] /ask fallback:", error?.message || error);
      const q = question.toLowerCase();
      let answer =
        "48 of 60 ledger records matched (80.0% match rate), with 14 total exceptions flagged for review (4 amount mismatches, 3 date mismatches, 3 missing bank records, 2 duplicates, 2 unresolved).";
      if (q.includes("low") || q.includes("cause") || q.includes("why")) {
        answer =
          "The match rate is 80.0% because 12 ledger transactions failed auto-matching—4 due to cloud vendor fee/tax amount differences, 3 due to bank clearing date gaps (7–9 days), 3 missing bank entries, and 2 unresolved records—alongside 2 duplicate bank lines.";
      } else if (q.includes("review") || q.includes("how many")) {
        answer =
          "14 records require human review (12 ledger exceptions plus 2 duplicate bank entries).";
      } else if (q.includes("missing")) {
        answer =
          "3 internal ledger transactions (Netflix, Zomato, Swiggy) have no matching record in the bank statement.";
      }
      return {
        question,
        answer,
        is_fallback: true,
      };
    }
  },
};

export default api;
