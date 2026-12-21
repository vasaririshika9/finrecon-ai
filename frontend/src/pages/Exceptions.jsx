// FinRecon AI — Exceptions Page (Coverflow Gallery on top, Ledger Table below)
import React, { useState } from 'react';
import CoverflowGallery from '../components/CoverflowGallery';
import ExceptionTable from '../components/ExceptionTable';
import MockBanner from '../components/MockBanner';
import { SummaryStripSkeleton, LedgerTableSkeleton } from '../components/Skeleton';
import { useReconciliationData } from '../hooks/useReconciliationData';

export default function Exceptions() {
  const {
    exceptions,
    loading,
    isFallback,
    decisions,
    recordDecision,
    refresh,
  } = useReconciliationData({ includeResults: true, includeExceptions: true });

  const [activeIndex, setActiveIndex] = useState(0);

  const amtMismatches = exceptions.filter((r) => r.status === 'AMOUNT_MISMATCH').length;
  const dateMismatches = exceptions.filter((r) => r.status === 'DATE_MISMATCH').length;
  const missingRecords = exceptions.filter((r) => r.status === 'MISSING_BANK_RECORD').length;
  const approvedCount = exceptions.filter((r) => decisions[r.transaction_id] === 'APPROVED').length;

  return (
    <div className="space-y-8">
      <MockBanner visible={isFallback} />

      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            Quarantine queue
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
            Exceptions requiring human review
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1 tabular-nums">
            {exceptions.length} flagged records · {amtMismatches} amount · {dateMismatches} date · {missingRecords} missing · {approvedCount} controller-approved
          </p>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="px-4 py-2 rounded-full border border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-sm font-medium text-[var(--text-primary)] transition-colors disabled:opacity-50 focus-ring self-start sm:self-auto"
        >
          Refresh queue
        </button>
      </section>

      {loading ? (
        <div className="space-y-6">
          <SummaryStripSkeleton />
          <LedgerTableSkeleton rows={6} />
        </div>
      ) : (
        <>
          {/* Coverflow Gallery (autoplay off by default on Exceptions page) */}
          <CoverflowGallery
            items={exceptions}
            autoplay={false}
            activeIndex={activeIndex}
            onActiveChange={setActiveIndex}
            decisions={decisions}
            onApproveMatch={(item) => recordDecision(item.transaction_id, 'APPROVED')}
            onMarkException={(item) => recordDecision(item.transaction_id, 'EXCEPTION')}
          />

          {/* Ledger Table of all exceptions */}
          <ExceptionTable
            data={exceptions}
            activeIndex={activeIndex}
            onSelectIndex={setActiveIndex}
            decisions={decisions}
          />
        </>
      )}
    </div>
  );
}
