// FinRecon AI
import React from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';

function getBadgeTokens(status) {
  if (status === 'MATCHED') {
    return {
      backgroundColor: 'var(--badge-matched-bg)',
      color: 'var(--badge-matched-text)',
      borderColor: 'var(--badge-matched-border)',
    };
  }
  if (status === 'FUZZY_MATCHED') {
    return {
      backgroundColor: 'var(--badge-fuzzy-bg)',
      color: 'var(--badge-fuzzy-text)',
      borderColor: 'var(--badge-fuzzy-border)',
    };
  }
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

export default function TransactionTable({ data = [] }) {
  return (
    <div className="bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border)] overflow-hidden shadow-lg">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-[var(--color-text-secondary)]">
          <thead className="bg-[var(--color-bg-main)] text-[var(--color-text-primary)] uppercase text-xs font-semibold border-b border-[var(--color-border)]">
            <tr>
              <th className="px-6 py-4">Txn ID</th>
              <th className="px-6 py-4">Vendor</th>
              <th className="px-6 py-4">Ledger Amount</th>
              <th className="px-6 py-4">Bank Vendor</th>
              <th className="px-6 py-4">Bank Amount</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Confidence</th>
              <th className="px-6 py-4">Review</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {data.map((row, i) => {
              const txnId = row.transaction_id || row.id || `TXN-${i + 1}`;
              const vendor = row.ledger_vendor || row.vendor || 'N/A';
              const bankVendor = row.bank_vendor || '—';
              const lAmt = row.ledger_amount != null ? parseFloat(row.ledger_amount).toFixed(2) : '—';
              const bAmt = row.bank_amount != null ? parseFloat(row.bank_amount).toFixed(2) : '—';
              const status = row.status || 'Unknown';
              const conf = row.confidence != null ? Number(row.confidence).toFixed(1) : '—';
              const needsReview = row.requires_human_review ?? row.human_review ?? false;

              return (
                <tr key={i} className="hover:bg-[var(--color-bg-hover)] transition-colors">
                  <td className="px-6 py-4 font-mono text-xs text-[var(--color-text-primary)] font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[var(--color-accent)] border border-[var(--color-border)]"></span>
                      {txnId}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-[var(--color-text-primary)]">{vendor}</td>
                  <td className="px-6 py-4 font-mono text-[var(--color-text-primary)]">₹{lAmt}</td>
                  <td className="px-6 py-4 text-[var(--color-text-secondary)]">{bankVendor}</td>
                  <td className="px-6 py-4 font-mono text-[var(--color-text-primary)]">₹{bAmt}</td>
                  <td className="px-6 py-4">
                    <span
                      className="px-2.5 py-1 rounded-full text-xs font-semibold border inline-block whitespace-nowrap"
                      style={getBadgeTokens(status)}
                    >
                      {status}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-[var(--color-text-primary)]">{conf}%</td>
                  <td className="px-6 py-4">
                    {needsReview ? (
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border bg-[var(--color-accent)] text-[var(--color-text-on-accent)] border-[var(--color-border)]"
                      >
                        <AlertCircle size={14} /> Required
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-primary)]">
                        <CheckCircle size={15} /> Verified
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {data.length === 0 && (
          <div className="p-8 text-center text-[var(--color-text-secondary)]">
            No transactions found.
          </div>
        )}
      </div>
    </div>
  );
}
