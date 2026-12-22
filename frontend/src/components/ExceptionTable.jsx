// FinRecon AI — Accounting-ledger table for quarantined exceptions
import React from 'react';
import StatusBadge from './StatusBadge';
import { formatMoney, formatDifference, getOneSentenceReason } from '../utils/format';

export default function ExceptionTable({
  data = [],
  activeIndex = 0,
  onSelectIndex,
  decisions = {},
}) {
  const totalLedger = data.reduce((sum, r) => sum + Number(r.ledger_amount ?? 0), 0);
  const totalDiff = data.reduce((sum, r) => {
    if (r.amount_difference != null) return sum + Number(r.amount_difference);
    if (r.ledger_amount != null && r.bank_amount != null) {
      return sum + Math.abs(Number(r.ledger_amount) - Number(r.bank_amount));
    }
    return sum;
  }, 0);

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden">
      <div className="px-5 py-4 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Exception ledger
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Select any row to bring that exception into the Coverflow review deck above.
          </p>
        </div>
        <span className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
          {data.length} items requiring review
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border)] text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              <th className="px-4 py-3.5 text-left border-r border-[var(--border)]">Reference</th>
              <th className="px-4 py-3.5 text-left border-r border-[var(--border)]">Date</th>
              <th className="px-4 py-3.5 text-left border-r border-[var(--border)]">Vendor &amp; reason</th>
              <th className="px-4 py-3.5 text-right border-r border-[var(--border)]">Ledger</th>
              <th className="px-4 py-3.5 text-right border-r border-[var(--border)]">Bank</th>
              <th className="px-4 py-3.5 text-right border-r border-[var(--border)]">Difference</th>
              <th className="px-4 py-3.5 text-left border-r border-[var(--border)]">Status</th>
              <th className="px-4 py-3.5 text-right">Confidence</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--border)]">
            {data.map((row, idx) => {
              const txnId = row.transaction_id || `EXC-${idx + 1}`;
              const isSelected = idx === activeIndex;
              const decision = decisions[txnId];

              return (
                <tr
                  key={txnId}
                  onClick={() => onSelectIndex && onSelectIndex(idx)}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[var(--accent-soft)]'
                      : 'hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  <td className="px-4 py-3.5 font-semibold text-[var(--accent)] tabular-nums border-r border-[var(--border)] whitespace-nowrap">
                    {txnId}
                  </td>
                  <td className="px-4 py-3.5 text-[var(--text-secondary)] tabular-nums border-r border-[var(--border)] whitespace-nowrap">
                    {row.ledger_date || '—'}
                  </td>
                  <td className="px-4 py-3.5 border-r border-[var(--border)]">
                    <div className="font-medium text-[var(--text-primary)]">
                      {row.ledger_vendor || 'Unknown'}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] mt-0.5 max-w-md truncate">
                      {getOneSentenceReason(row)}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right font-medium text-[var(--text-primary)] tabular-nums border-r border-[var(--border)] whitespace-nowrap">
                    {formatMoney(row.ledger_amount)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-medium text-[var(--text-secondary)] tabular-nums border-r border-[var(--border)] whitespace-nowrap">
                    {formatMoney(row.bank_amount)}
                  </td>
                  <td
                    className="px-4 py-3.5 text-right font-semibold tabular-nums border-r border-[var(--border)] whitespace-nowrap"
                    style={{ color: 'var(--status-review)' }}
                  >
                    {formatDifference(row)}
                  </td>
                  <td className="px-4 py-3.5 border-r border-[var(--border)] whitespace-nowrap">
                    <StatusBadge status={row.status} decision={decision} />
                  </td>
                  <td className="px-4 py-3.5 text-right font-medium text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                    {row.confidence != null ? `${Number(row.confidence).toFixed(1)}%` : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>

          {data.length > 0 && (
            <tfoot>
              <tr className="ledger-total-row bg-[var(--bg-subtle)] font-semibold text-[var(--text-primary)]">
                <td colSpan={3} className="px-4 py-3.5 text-xs uppercase tracking-wider border-r border-[var(--border)]">
                  Total quarantined exposure ({data.length} records)
                </td>
                <td className="px-4 py-3.5 text-right tabular-nums border-r border-[var(--border)] whitespace-nowrap">
                  {formatMoney(totalLedger)}
                </td>
                <td className="px-4 py-3.5 text-right text-xs text-[var(--text-muted)] border-r border-[var(--border)]">
                  —
                </td>
                <td className="px-4 py-3.5 text-right tabular-nums border-r border-[var(--border)] whitespace-nowrap">
                  {formatMoney(totalDiff)}
                </td>
                <td colSpan={2} className="px-4 py-3.5 text-right text-xs text-[var(--text-muted)]">
                  Ruled audit total
                </td>
              </tr>
            </tfoot>
          )}
        </table>

        {data.length === 0 && (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              No unresolved exceptions
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              All transactions in the current batch reconciled cleanly.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
