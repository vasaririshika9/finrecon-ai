// FinRecon AI
import React from 'react';
import { AlertOctagon } from 'lucide-react';

function getExceptionBadgeTokens(status) {
  if (status === 'AMOUNT_MISMATCH' || status === 'DATE_MISMATCH') {
    return {
      backgroundColor: 'var(--badge-warning-bg)',
      color: 'var(--badge-warning-text)',
      borderColor: 'var(--badge-warning-border)',
    };
  }
  return {
    backgroundColor: 'var(--badge-danger-bg)',
    color: 'var(--badge-danger-text)',
    borderColor: 'var(--badge-danger-border)',
  };
}

export default function ExceptionTable({ data = [] }) {
  return (
    <div className="bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border)] overflow-hidden shadow-lg">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-[var(--color-text-secondary)]">
          <thead className="bg-[var(--color-bg-main)] text-[var(--color-text-primary)] uppercase text-xs font-semibold border-b border-[var(--color-border)]">
            <tr>
              <th className="px-6 py-4">Transaction ID</th>
              <th className="px-6 py-4">Ledger Vendor</th>
              <th className="px-6 py-4">Issue Type</th>
              <th className="px-6 py-4">Ledger Amount</th>
              <th className="px-6 py-4">Bank Amount</th>
              <th className="px-6 py-4">Difference</th>
              <th className="px-6 py-4">Confidence</th>
              <th className="px-6 py-4">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {data.map((row, i) => {
              const txnId = row.transaction_id || row.id || `EXC-${i + 1}`;
              const vendor = row.ledger_vendor || row.vendor || 'N/A';
              const status = row.status || row.issue_type || 'EXCEPTION';
              const lAmt = row.ledger_amount != null ? `₹${parseFloat(row.ledger_amount).toFixed(2)}` : '—';
              const bAmt = row.bank_amount != null ? `₹${parseFloat(row.bank_amount).toFixed(2)}` : '—';

              let diffText = '—';
              if (row.amount_difference != null) {
                diffText = `₹${parseFloat(row.amount_difference).toFixed(2)}`;
              } else if (row.date_difference_days != null) {
                diffText = `${row.date_difference_days} days`;
              } else if (row.difference != null) {
                diffText = `₹${parseFloat(row.difference).toFixed(2)}`;
              }

              const conf = row.confidence != null ? Number(row.confidence).toFixed(1) : '30.0';

              return (
                <tr key={i} className="hover:bg-[var(--color-bg-hover)] transition-colors">
                  <td className="px-6 py-4 font-mono text-xs font-semibold text-[var(--color-text-primary)]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[var(--color-accent)] border border-[var(--color-border)]"></span>
                      {txnId}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-[var(--color-text-primary)]">{vendor}</td>
                  <td className="px-6 py-4">
                    <span
                      className="px-2.5 py-1 rounded-full text-xs font-semibold border inline-block whitespace-nowrap"
                      style={getExceptionBadgeTokens(status)}
                    >
                      {status}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-[var(--color-text-primary)]">{lAmt}</td>
                  <td className="px-6 py-4 font-mono text-[var(--color-text-secondary)]">{bAmt}</td>
                  <td className="px-6 py-4 font-mono text-xs font-semibold text-[var(--color-text-primary)]">
                    <span className="px-2 py-1 rounded bg-[var(--color-bg-main)] border border-[var(--color-border)]">
                      {diffText}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-[var(--color-text-primary)]">{conf}%</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => alert(`Reviewing exception: ${txnId}\nVendor: ${vendor}\nStatus: ${status}\nNotes: ${row.notes || 'Discrepancy flagged for human audit.'}`)}
                      className="flex items-center gap-1.5 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-text-on-accent)] transition-colors text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg border border-[var(--color-border)]"
                    >
                      <AlertOctagon size={14} /> Review
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {data.length === 0 && (
          <div className="p-8 text-center text-[var(--color-text-secondary)]">
            No exceptions found.
          </div>
        )}
      </div>
    </div>
  );
}
