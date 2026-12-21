// FinRecon AI — Accounting-ledger table for all reconciled transactions
import React from 'react';
import StatusBadge from './StatusBadge';
import { formatMoney, formatDifference, formatSourceSummary } from '../utils/format';

export default function TransactionTable({
  data = [],
  sortKey = 'transaction_id',
  sortDir = 'asc',
  onSort,
  totalAmount = 0,
  totalDifference = 0,
  decisions = {},
}) {
  const columns = [
    { key: 'transaction_id', label: 'Reference', align: 'left' },
    { key: 'ledger_date', label: 'Date', align: 'left' },
    { key: 'ledger_vendor', label: 'Vendor', align: 'left' },
    { key: 'source', label: 'Source', align: 'left', sortable: false },
    { key: 'ledger_amount', label: 'Amount', align: 'right' },
    { key: 'difference', label: 'Difference', align: 'right' },
    { key: 'status', label: 'Status', align: 'left' },
    { key: 'confidence', label: 'Confidence', align: 'right' },
  ];

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border)] text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {columns.map((col, idx) => {
                const isSortable = col.sortable !== false && Boolean(onSort);
                const isActive = sortKey === col.key;
                const alignClass = col.align === 'right' ? 'text-right' : 'text-left';
                const borderRule = idx < columns.length - 1 ? 'border-r border-[var(--border)]' : '';

                return (
                  <th
                    key={col.key}
                    className={`px-4 py-3.5 whitespace-nowrap ${alignClass} ${borderRule}`}
                  >
                    {isSortable ? (
                      <button
                        type="button"
                        onClick={() => onSort(col.key)}
                        className={`inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider hover:text-[var(--text-primary)] focus-ring rounded ${
                          col.align === 'right' ? 'ml-auto' : ''
                        } ${isActive ? 'text-[var(--accent)]' : ''}`}
                      >
                        <span>{col.label}</span>
                        <span className="text-[10px]">
                          {isActive ? (sortDir === 'asc' ? 'ASC' : 'DESC') : ''}
                        </span>
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--border)]">
            {data.map((row, i) => {
              const txnId = row.transaction_id || `TXN-${i + 1}`;
              const decision = decisions[txnId];
              return (
                <tr
                  key={txnId}
                  className="hover:bg-[var(--bg-hover)] transition-colors"
                >
                  <td className="px-4 py-3.5 font-medium text-[var(--accent)] tabular-nums border-r border-[var(--border)] whitespace-nowrap">
                    {txnId}
                  </td>
                  <td className="px-4 py-3.5 text-[var(--text-secondary)] tabular-nums border-r border-[var(--border)] whitespace-nowrap">
                    {row.ledger_date || '—'}
                  </td>
                  <td className="px-4 py-3.5 border-r border-[var(--border)]">
                    <div className="font-medium text-[var(--text-primary)]">
                      {row.ledger_vendor || 'N/A'}
                    </div>
                    {row.bank_vendor && row.bank_vendor !== row.ledger_vendor && (
                      <div className="text-xs text-[var(--text-muted)] mt-0.5">
                        Bank: {row.bank_vendor}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[var(--text-muted)] border-r border-[var(--border)] whitespace-nowrap">
                    {formatSourceSummary(row)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-medium text-[var(--text-primary)] tabular-nums border-r border-[var(--border)] whitespace-nowrap">
                    {formatMoney(row.ledger_amount)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-medium text-[var(--text-secondary)] tabular-nums border-r border-[var(--border)] whitespace-nowrap">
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
                <td colSpan={4} className="px-4 py-3.5 text-xs uppercase tracking-wider border-r border-[var(--border)]">
                  Filtered ledger total ({data.length} records)
                </td>
                <td className="px-4 py-3.5 text-right tabular-nums border-r border-[var(--border)] whitespace-nowrap">
                  {formatMoney(totalAmount)}
                </td>
                <td className="px-4 py-3.5 text-right tabular-nums border-r border-[var(--border)] whitespace-nowrap">
                  {formatMoney(totalDifference)}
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
              No matching transactions
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Clear your search filter or run reconciliation to populate records.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
