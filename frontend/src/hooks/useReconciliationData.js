// FinRecon AI — Shared hook for loading reconciliation summary, results, and exceptions
import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";

const REVIEW_STORAGE_KEY = "finrecon_review_decisions_v1";

function loadDecisions() {
  try {
    const raw = localStorage.getItem(REVIEW_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function useReconciliationData({ includeResults = true, includeExceptions = false } = {}) {
  const [metrics, setMetrics] = useState(null);
  const [results, setResults] = useState([]);
  const [exceptions, setExceptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);
  const [isFallback, setIsFallback] = useState(false);
  const [decisions, setDecisions] = useState(() => loadDecisions());

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const tasks = [api.getSummary()];
      if (includeResults || includeExceptions) tasks.push(api.getResults());
      if (includeExceptions) tasks.push(api.getExceptions());

      const responses = await Promise.all(tasks);
      const summaryRes = responses[0];
      const resultsRes = includeResults || includeExceptions ? responses[1] : null;
      const exceptionsRes = includeExceptions ? responses[2] : null;

      let fallbackDetected = Boolean(summaryRes?.is_fallback);

      if (summaryRes) {
        setMetrics(summaryRes.metrics || summaryRes.summary || null);
      }

      const resultById = new Map();
      if (Array.isArray(resultsRes)) {
        if (resultsRes.isFallback) fallbackDetected = true;
        setResults(resultsRes);
        resultsRes.forEach((r) => resultById.set(r.transaction_id, r));
      }

      if (Array.isArray(exceptionsRes)) {
        if (exceptionsRes.isFallback) fallbackDetected = true;
        // Enrich ExceptionRecord with gateway fields from /results for 3-source comparison
        const enriched = exceptionsRes.map((exc) => {
          const full = resultById.get(exc.transaction_id);
          return full
            ? {
                ...full,
                ...exc,
                gateway_merchant: exc.gateway_merchant ?? full.gateway_merchant ?? null,
                gateway_net_amount: exc.gateway_net_amount ?? full.gateway_net_amount ?? null,
                gateway_settlement_date:
                  exc.gateway_settlement_date ?? full.gateway_settlement_date ?? null,
              }
            : exc;
        });
        setExceptions(enriched);
      }

      setIsFallback(fallbackDetected);
    } finally {
      setLoading(false);
    }
  }, [includeResults, includeExceptions]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const generateData = useCallback(async () => {
    setActionBusy(true);
    setActionMessage("Generating synthetic ledger, bank, and gateway records...");
    try {
      const res = await api.generateData();
      setIsFallback(Boolean(res?.is_fallback));
      setActionMessage(res?.message || "Synthetic data generated.");
      await refresh();
    } catch {
      setActionMessage("Unable to generate data. Check backend connection.");
    } finally {
      setActionBusy(false);
    }
  }, [refresh]);

  const runReconciliation = useCallback(async () => {
    setActionBusy(true);
    setActionMessage("Running multi-source reconciliation engine...");
    try {
      const res = await api.runReconciliation();
      const nextMetrics = res?.metrics || res?.summary || null;
      if (nextMetrics) setMetrics(nextMetrics);
      setIsFallback(Boolean(res?.is_fallback));
      await refresh();
      setActionMessage(
        res?.is_fallback
          ? "Running on offline mock data."
          : `Reconciliation complete. Match rate: ${nextMetrics?.match_rate ?? 0}%.`
      );
    } catch {
      setActionMessage("Reconciliation failed. Check backend connection.");
    } finally {
      setActionBusy(false);
    }
  }, [refresh]);

  const recordDecision = useCallback((transactionId, decision) => {
    setDecisions((prev) => {
      const next = { ...prev, [transactionId]: decision };
      try {
        localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  return {
    metrics,
    results,
    exceptions,
    loading,
    actionBusy,
    actionMessage,
    isFallback,
    decisions,
    recordDecision,
    refresh,
    generateData,
    runReconciliation,
  };
}
