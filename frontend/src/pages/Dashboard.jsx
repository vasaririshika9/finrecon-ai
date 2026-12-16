// FinRecon AI
import React, { useEffect, useState } from 'react';
import { Database, Play, RefreshCw, FileText, CheckSquare, AlertTriangle, HelpCircle } from 'lucide-react';
import MetricCard from '../components/MetricCard';
import ReconciliationChart from '../components/ReconciliationChart';
import { api } from '../services/api';

export default function Dashboard() {
  const [loading, setLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [isFallback, setIsFallback] = useState(false);

  useEffect(() => {
    let mounted = true;
    api.getSummary().then((data) => {
      if (!mounted) return;
      const m = data.metrics || data.summary;
      if (m) setMetrics(m);
      setIsFallback(Boolean(data.is_fallback));
      if (data.is_fallback) {
        setActionMessage('Offline fallback active: backend unreachable, showing mock metrics.');
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    setActionMessage('Generating synthetic financial transactions...');
    try {
      const res = await api.generateData();
      setActionMessage(res.message || 'Synthetic data generated successfully!');
    } catch (err) {
      setActionMessage('Failed generating data. Check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleReconcile = async () => {
    setLoading(true);
    setActionMessage('Running reconciliation engine across Ledger, Bank, and Gateway...');
    try {
      const data = await api.runReconciliation();
      const m = data.metrics || data.summary;
      setMetrics(m);
      setIsFallback(Boolean(data.is_fallback));
      if (data.is_fallback) {
        setActionMessage('Offline fallback active: backend unreachable, showing mock metrics.');
      } else {
        setActionMessage(`Reconciliation complete! Match rate: ${m.match_rate}%`);
      }
    } catch (err) {
      setActionMessage('Reconciliation failed. Check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const total = metrics?.total_records ?? 0;
  const matchRate = metrics?.match_rate != null ? `${metrics.match_rate}%` : '0.0%';
  const exceptionsCount = (metrics?.amount_mismatches ?? 0) +
    (metrics?.date_mismatches ?? 0) +
    (metrics?.missing_records ?? 0) +
    (metrics?.duplicates ?? 0) +
    (metrics?.unresolved_exceptions ?? 0);
  const reviewCount = exceptionsCount;

  const auditRows = [
    {
      label: 'Exact Matches (100% confidence):',
      value: metrics?.exact_matches ?? 0,
      dotStyle: { backgroundColor: 'var(--badge-matched-bg)', borderColor: 'var(--color-border)' },
    },
    {
      label: 'Fuzzy Vendor Matches (75-94% confidence):',
      value: metrics?.fuzzy_matches ?? 0,
      dotStyle: { backgroundColor: 'var(--color-accent)', borderColor: 'var(--color-border)' },
    },
    {
      label: 'Amount Mismatches:',
      value: metrics?.amount_mismatches ?? 0,
      dotStyle: { backgroundColor: 'var(--color-accent-hover)', borderColor: 'var(--color-border)' },
    },
    {
      label: 'Date Mismatches:',
      value: metrics?.date_mismatches ?? 0,
      dotStyle: { backgroundColor: 'var(--color-text-secondary)', borderColor: 'var(--color-border)' },
    },
    {
      label: 'Missing Bank Records:',
      value: metrics?.missing_records ?? 0,
      dotStyle: { backgroundColor: 'var(--color-bg-main)', borderColor: 'var(--color-accent)' },
    },
    {
      label: 'Duplicate Bank Entries:',
      value: metrics?.duplicates ?? 0,
      dotStyle: { backgroundColor: 'var(--color-bg-hover)', borderColor: 'var(--color-border)' },
    },
    {
      label: 'Unresolved Exceptions:',
      value: metrics?.unresolved_exceptions ?? 0,
      dotStyle: { backgroundColor: 'var(--color-accent)', borderColor: 'var(--color-text-primary)' },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between bg-[var(--color-bg-card)] p-6 rounded-xl border border-[var(--color-border)] shadow-lg gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-1">Welcome to FinRecon AI</h2>
          <p className="text-[var(--color-text-secondary)] text-sm">
            Autonomous multi-source financial transaction reconciliation controller.
          </p>
          {actionMessage && (
            <p
              className={`text-xs font-semibold mt-3 px-3 py-1.5 rounded-md border w-fit ${
                isFallback
                  ? 'bg-[var(--color-accent)] text-[var(--color-text-on-accent)] border-[var(--color-border)]'
                  : 'bg-[var(--color-bg-main)] text-[var(--color-text-primary)] border-[var(--color-accent)]'
              }`}
            >
              {isFallback ? '⚠️' : 'ℹ️'} {actionMessage}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="flex items-center gap-2 bg-[var(--color-bg-main)] hover:bg-[var(--color-bg-hover)] text-[var(--color-text-primary)] px-4 py-2.5 rounded-lg font-medium transition-colors border border-[var(--color-border)] disabled:opacity-50 text-sm"
          >
            <Database size={18} /> Generate Data
          </button>
          <button
            onClick={handleReconcile}
            disabled={loading}
            className="flex items-center gap-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-on-accent)] px-5 py-2.5 rounded-lg font-semibold transition-colors shadow-lg border border-[var(--color-border)] disabled:opacity-50 text-sm"
          >
            {loading ? <RefreshCw className="animate-spin" size={18} /> : <Play size={18} />} Run Reconciliation
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      {metrics && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <MetricCard
              title="Total Ledger Records"
              value={total}
              icon={FileText}
              tone="neutral"
            />
            <MetricCard
              title="Autonomous Match Rate"
              value={matchRate}
              icon={CheckSquare}
              tone="accent"
            />
            <MetricCard
              title="Exceptions Detected"
              value={exceptionsCount}
              icon={AlertTriangle}
              tone="warning"
            />
            <MetricCard
              title="Human Review Required"
              value={reviewCount}
              icon={HelpCircle}
              tone="neutral"
            />
          </div>

          {/* Charts & System Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <ReconciliationChart data={metrics} />
            </div>

            <div className="lg:col-span-2 bg-[var(--color-bg-card)] p-6 rounded-xl border border-[var(--color-border)] shadow-lg flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-4">
                  Controller Audit Summary
                </h3>
                <div className="space-y-3 text-[var(--color-text-secondary)] text-sm">
                  {auditRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between p-3 bg-[var(--color-bg-main)] rounded-lg border border-[var(--color-border)]"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="w-2.5 h-2.5 rounded-full border" style={row.dotStyle}></span>
                        {row.label}
                      </span>
                      <strong className="text-[var(--color-text-primary)] font-mono">{row.value}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 p-4 bg-[var(--color-bg-main)] rounded-lg border border-[var(--color-border)]">
                <p className="text-xs text-[var(--color-text-secondary)] italic">
                  "FinRecon AI operates on an honest reconciliation policy: unresolved transactions and discrepancies are explicitly separated from verified matches for human controller audit."
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Empty State */}
      {!metrics && !loading && (
        <div className="h-72 flex flex-col items-center justify-center border-2 border-dashed border-[var(--color-border)] rounded-xl text-[var(--color-text-secondary)] p-8 text-center bg-[var(--color-bg-card)]">
          <div className="p-3 rounded-xl bg-[var(--color-accent)] text-[var(--color-text-on-accent)] mb-4">
            <Database size={32} />
          </div>
          <h4 className="text-[var(--color-text-primary)] font-medium mb-1">No Reconciliation Batch Loaded</h4>
          <p className="text-sm max-w-md text-[var(--color-text-secondary)] mb-4">
            Click <strong>Generate Data</strong> to populate internal ledger and statements, then click <strong>Run Reconciliation</strong> to view real-time matching metrics.
          </p>
          <button
            onClick={handleReconcile}
            className="flex items-center gap-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-on-accent)] px-4 py-2 rounded-lg text-sm font-semibold transition-colors border border-[var(--color-border)]"
          >
            <Play size={16} /> Run First Reconciliation
          </button>
        </div>
      )}
    </div>
  );
}
