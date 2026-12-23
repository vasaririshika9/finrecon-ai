// FinRecon AI — Dashboard Page
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import DashboardCharts from '../components/DashboardCharts';
import StatusBadge from '../components/StatusBadge';
import {
  SummaryStripSkeleton,
  ChartGridSkeleton,
  LedgerTableSkeleton,
} from '../components/Skeleton';
import { useReconciliationData } from '../hooks/useReconciliationData';
import { formatMoney } from '../utils/format';

export default function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const [welcomeMessage] = useState(location.state?.welcome || '');
  const {
    metrics,
    results,
    loading,
    actionBusy,
    actionMessage,
    generateData,
    runReconciliation,
  } = useReconciliationData({ includeResults: true });

  useEffect(() => {
    if (location.state?.welcome) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  const totalRecords = metrics?.total_records ?? 0;
  const matchRate = metrics?.match_rate != null ? `${Number(metrics.match_rate).toFixed(1)}%` : '0.0%';
  const exceptionsCount =
    (metrics?.amount_mismatches ?? 0) +
    (metrics?.date_mismatches ?? 0) +
    (metrics?.missing_records ?? 0) +
    (metrics?.duplicates ?? 0) +
    (metrics?.unresolved_exceptions ?? 0);
  const humanReviewCount = exceptionsCount;

  const totalLedgerVolume = results
    .filter((r) => r.status !== 'DUPLICATE')
    .reduce((sum, r) => sum + Number(r.ledger_amount ?? 0), 0);

  const volumeByStatus = (predicate) =>
    results.filter(predicate).reduce((sum, r) => sum + Number(r.ledger_amount ?? 0), 0);

  const auditRows = [
    {
      category: 'Exact matches',
      status: 'MATCHED',
      policy: 'Auto-resolved (95–100% confidence)',
      count: metrics?.exact_matches ?? 0,
      volume: volumeByStatus((r) => r.status === 'MATCHED'),
    },
    {
      category: 'Fuzzy vendor matches',
      status: 'FUZZY_MATCHED',
      policy: 'Auto-resolved (75–94% confidence)',
      count: metrics?.fuzzy_matches ?? 0,
      volume: volumeByStatus((r) => r.status === 'FUZZY_MATCHED'),
    },
    {
      category: 'Amount mismatches',
      status: 'AMOUNT_MISMATCH',
      policy: 'Needs review (50–74% confidence)',
      count: metrics?.amount_mismatches ?? 0,
      volume: volumeByStatus((r) => r.status === 'AMOUNT_MISMATCH'),
    },
    {
      category: 'Date mismatches',
      status: 'DATE_MISMATCH',
      policy: 'Needs review (>3 day gap)',
      count: metrics?.date_mismatches ?? 0,
      volume: volumeByStatus((r) => r.status === 'DATE_MISMATCH'),
    },
    {
      category: 'Missing bank records',
      status: 'MISSING_BANK_RECORD',
      policy: 'Exception (absent from bank)',
      count: metrics?.missing_records ?? 0,
      volume: volumeByStatus((r) => r.status === 'MISSING_BANK_RECORD'),
    },
    {
      category: 'Duplicate bank entries',
      status: 'DUPLICATE',
      policy: 'Exception (repeated bank debit)',
      count: metrics?.duplicates ?? 0,
      volume: volumeByStatus((r) => r.status === 'DUPLICATE'),
    },
    {
      category: 'Unresolved discrepancies',
      status: 'UNRESOLVED',
      policy: 'Exception (amount & date differ)',
      count: metrics?.unresolved_exceptions ?? 0,
      volume: volumeByStatus((r) => r.status === 'UNRESOLVED'),
    },
  ];

  const totalAuditCount = auditRows.reduce((sum, row) => sum + row.count, 0);

  return (
    <div className="space-y-8">
      {/* Airy Hero */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[var(--border)]">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            Multi-source reconciliation
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] mt-2">
            Autonomous Finance Controller
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-2 leading-relaxed">
            Compare internal ledger entries, bank statements, and payment gateway settlements with confidence-scored audit transparency.
          </p>
          {welcomeMessage && (
            <p className="mt-3 text-sm font-semibold text-[var(--accent)]" role="status">
              {welcomeMessage}
            </p>
          )}
          {actionMessage && (
            <p className="mt-3 text-xs font-medium text-[var(--accent)]">
              {actionMessage}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={generateData}
            disabled={actionBusy}
            className="px-5 py-2.5 rounded-full border border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-sm font-semibold text-[var(--text-primary)] transition-colors disabled:opacity-50 focus-ring"
          >
            Generate data
          </button>
          <button
            type="button"
            onClick={runReconciliation}
            disabled={actionBusy}
            className="px-6 py-2.5 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-sm font-semibold text-[var(--text-on-accent)] transition-colors disabled:opacity-50 focus-ring"
          >
            {actionBusy ? 'Processing...' : 'Run reconciliation'}
          </button>
        </div>
      </section>

      {/* Summary Strip */}
      {loading ? (
        <SummaryStripSkeleton />
      ) : (
        <section
          aria-label="Reconciliation summary"
          className="grid grid-cols-2 lg:grid-cols-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden"
        >
          <div className="p-6 border-b lg:border-b-0 border-r border-[var(--border)]">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Total records
            </p>
            <p className="text-3xl font-bold text-[var(--text-primary)] tabular-nums mt-2">
              {totalRecords}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1 tabular-nums">
              {formatMoney(totalLedgerVolume)} ledger volume
            </p>
          </div>

          <div className="p-6 border-b lg:border-b-0 lg:border-r border-[var(--border)]">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Match rate
            </p>
            <p
              className="text-3xl font-bold tabular-nums mt-2"
              style={{ color: 'var(--status-matched)' }}
            >
              {matchRate}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1 tabular-nums">
              {metrics?.matched_records ?? 0} auto-resolved
            </p>
          </div>

          <div className="p-6 border-r border-[var(--border)]">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Exceptions
            </p>
            <p
              className="text-3xl font-bold tabular-nums mt-2"
              style={{ color: 'var(--status-exception)' }}
            >
              {exceptionsCount}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Quarantined for audit
            </p>
          </div>

          <div className="p-6">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Human review
            </p>
            <p
              className="text-3xl font-bold tabular-nums mt-2"
              style={{ color: 'var(--status-review)' }}
            >
              {humanReviewCount}
            </p>
            <Link
              to="/exceptions"
              className="inline-block text-xs font-semibold text-[var(--accent)] hover:underline mt-1"
            >
              Open review queue
            </Link>
          </div>
        </section>
      )}

      {/* Charts */}
      {loading ? (
        <ChartGridSkeleton />
      ) : (
        <DashboardCharts metrics={metrics} results={results} />
      )}

      {/* Audit Summary as an Accounting Ledger Table */}
      {loading ? (
        <LedgerTableSkeleton rows={7} />
      ) : (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Controller audit summary
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Ledger reconciliation breakdown by resolution classification
              </p>
            </div>
            <Link
              to="/reconciliation"
              className="px-3.5 py-1.5 rounded-full border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors focus-ring"
            >
              View full ledger
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border)] text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  <th className="px-5 py-3.5 text-left border-r border-[var(--border)]">Classification</th>
                  <th className="px-5 py-3.5 text-left border-r border-[var(--border)]">Status</th>
                  <th className="px-5 py-3.5 text-left border-r border-[var(--border)]">Controller rule</th>
                  <th className="px-5 py-3.5 text-right border-r border-[var(--border)]">Share</th>
                  <th className="px-5 py-3.5 text-right border-r border-[var(--border)]">Count</th>
                  <th className="px-5 py-3.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {auditRows.map((row) => {
                  const pct = totalAuditCount > 0 ? ((row.count / totalAuditCount) * 100).toFixed(1) : '0.0';
                  return (
                    <tr key={row.category} className="hover:bg-[var(--bg-hover)] transition-colors">
                      <td className="px-5 py-3.5 font-medium text-[var(--text-primary)] border-r border-[var(--border)] whitespace-nowrap">
                        {row.category}
                      </td>
                      <td className="px-5 py-3.5 border-r border-[var(--border)] whitespace-nowrap">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[var(--text-secondary)] border-r border-[var(--border)]">
                        {row.policy}
                      </td>
                      <td className="px-5 py-3.5 text-right text-[var(--text-secondary)] tabular-nums border-r border-[var(--border)] whitespace-nowrap">
                        {pct}%
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold text-[var(--text-primary)] tabular-nums border-r border-[var(--border)] whitespace-nowrap">
                        {row.count}
                      </td>
                      <td className="px-5 py-3.5 text-right font-medium text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                        {formatMoney(row.volume)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="ledger-total-row bg-[var(--bg-subtle)] font-semibold text-[var(--text-primary)]">
                  <td colSpan={3} className="px-5 py-3.5 text-xs uppercase tracking-wider border-r border-[var(--border)]">
                    Total batch audited (incl. duplicate bank lines)
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums border-r border-[var(--border)]">
                    100.0%
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums border-r border-[var(--border)]">
                    {totalAuditCount}
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums whitespace-nowrap">
                    {formatMoney(results.reduce((s, r) => s + Number(r.ledger_amount ?? 0), 0))}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
