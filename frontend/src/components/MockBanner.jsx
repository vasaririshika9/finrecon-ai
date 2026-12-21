// FinRecon AI — Subtle text banner displayed when offline mock fallback data is active
import React from 'react';

export default function MockBanner({ visible = false }) {
  if (!visible) return null;

  return (
    <div
      role="status"
      className="mb-6 px-4 py-2.5 rounded-xl border border-[var(--status-review-border)] bg-[var(--status-review-bg)] text-[var(--status-review)] text-xs font-medium flex flex-wrap items-center justify-between gap-2"
    >
      <span>
        Backend unreachable — displaying cached mock reconciliation data. Metrics and tables reflect the deterministic 60-record baseline.
      </span>
    </div>
  );
}
