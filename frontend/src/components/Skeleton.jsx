// FinRecon AI — Skeleton loading placeholders
import React from 'react';

export function SummaryStripSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 border border-[var(--border)] rounded-2xl bg-[var(--bg-surface)] overflow-hidden">
      {[0, 1, 2, 3].map((idx) => (
        <div key={idx} className="p-6 border-b lg:border-b-0 border-r border-[var(--border)] last:border-r-0">
          <div className="skeleton-block h-3 w-24 mb-3" />
          <div className="skeleton-block h-8 w-20" />
        </div>
      ))}
    </div>
  );
}

export function ChartGridSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {[0, 1, 2, 3].map((idx) => (
        <div key={idx} className="p-6 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]">
          <div className="skeleton-block h-4 w-44 mb-2" />
          <div className="skeleton-block h-3 w-64 mb-6" />
          <div className="skeleton-block h-48 w-full" />
        </div>
      ))}
    </div>
  );
}

export function LedgerTableSkeleton({ rows = 6 }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden">
      <div className="px-5 py-4 border-b border-[var(--border)] flex justify-between">
        <div className="skeleton-block h-4 w-40" />
        <div className="skeleton-block h-4 w-24" />
      </div>
      <div className="divide-y divide-[var(--border)]">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="px-5 py-4 grid grid-cols-4 gap-4 items-center">
            <div className="skeleton-block h-3.5 w-20" />
            <div className="skeleton-block h-3.5 w-32" />
            <div className="skeleton-block h-3.5 w-20 justify-self-end" />
            <div className="skeleton-block h-5 w-24 justify-self-end rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
