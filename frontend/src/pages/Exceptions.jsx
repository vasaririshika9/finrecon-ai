// FinRecon AI
import React, { useEffect, useState } from 'react';
import ExceptionTable from '../components/ExceptionTable';
import MetricCard from '../components/MetricCard';
import { api } from '../services/api';
import { Loader2, DollarSign, Calendar, FileQuestion, Users, RefreshCw } from 'lucide-react';

export default function Exceptions() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchExceptions = async () => {
    setLoading(true);
    try {
      const res = await api.getExceptions();
      setData(Array.isArray(res) ? res : []);
    } catch (err) {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExceptions();
  }, []);

  const amtMismatches = data.filter(r => r.status === 'AMOUNT_MISMATCH' || r.issue_type === 'Amount Mismatch').length;
  const dateMismatches = data.filter(r => r.status === 'DATE_MISMATCH' || r.issue_type === 'Date Mismatch').length;
  const missingRecords = data.filter(r => r.status === 'MISSING_BANK_RECORD' || r.issue_type === 'Missing Record').length;
  const reviewRequired = data.length;

  return (
    <div className="space-y-6">
      {/* Metric Cards dynamically reflecting exceptions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Amount Mismatches"
          value={amtMismatches}
          icon={DollarSign}
          tone="warning"
        />
        <MetricCard
          title="Date Mismatches"
          value={dateMismatches}
          icon={Calendar}
          tone="neutral"
        />
        <MetricCard
          title="Missing Records"
          value={missingRecords}
          icon={FileQuestion}
          tone="neutral"
        />
        <MetricCard
          title="Total In Review"
          value={reviewRequired}
          icon={Users}
          tone="accent"
        />
      </div>

      {/* Banner */}
      <div className="p-4 rounded-xl flex items-center justify-between border border-[var(--color-accent)] bg-[var(--color-bg-card)] shadow-lg">
        <div className="flex items-center gap-3">
          <span className="px-2 py-1 rounded-md bg-[var(--color-accent)] text-[var(--color-text-on-accent)] text-sm font-bold">
            ⚠️
          </span>
          <div>
            <p className="text-sm font-semibold text-[var(--color-text-primary)]">
              Autonomous Exception Quarantine
            </p>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
              These {data.length} transactions have discrepancies exceeding tolerance limits and have been flagged for manual finance controller review.
            </p>
          </div>
        </div>
        <button
          onClick={fetchExceptions}
          className="flex items-center gap-2 bg-[var(--color-bg-main)] hover:bg-[var(--color-bg-hover)] text-[var(--color-text-primary)] px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--color-border)] transition-colors"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-16 space-y-3 bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border)]">
          <Loader2 className="animate-spin text-[var(--color-accent)]" size={36} />
          <span className="text-sm text-[var(--color-text-secondary)]">Auditing exceptions...</span>
        </div>
      ) : (
        <ExceptionTable data={data} />
      )}
    </div>
  );
}
