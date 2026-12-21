// FinRecon AI — Full Reconciliation Ledger Page (search, filter, sort, pagination, totals)
import React, { useMemo, useState } from 'react';
import TransactionTable from '../components/TransactionTable';
import MockBanner from '../components/MockBanner';
import { LedgerTableSkeleton } from '../components/Skeleton';
import { useReconciliationData } from '../hooks/useReconciliationData';

const PAGE_SIZE = 15;

export default function Reconciliation() {
  const { results, loading, isFallback, decisions, refresh } = useReconciliationData({
    includeResults: true,
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortKey, setSortKey] = useState('transaction_id');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);

  const handleSort = (key) => {
    setPage(1);
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const filteredAndSorted = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    const filtered = results.filter((row) => {
      const vendor = (row.ledger_vendor || '').toLowerCase();
      const bankVendor = (row.bank_vendor || '').toLowerCase();
      const txnId = (row.transaction_id || '').toLowerCase();
      const matchesSearch =
        !term || vendor.includes(term) || bankVendor.includes(term) || txnId.includes(term);

      if (!matchesSearch) return false;
      if (statusFilter === 'ALL') return true;
      if (statusFilter === 'MATCHED_GROUP') {
        return row.status === 'MATCHED' || row.status === 'FUZZY_MATCHED';
      }
      if (statusFilter === 'EXCEPTIONS_GROUP') {
        return row.status !== 'MATCHED' && row.status !== 'FUZZY_MATCHED';
      }
      return row.status === statusFilter;
    });

    const getNumericDiff = (row) => {
      if (row.amount_difference != null) return Number(row.amount_difference);
      if (row.date_difference_days != null) return Number(row.date_difference_days);
      if (row.ledger_amount != null && row.bank_amount != null) {
        return Math.abs(Number(row.ledger_amount) - Number(row.bank_amount));
      }
      return 0;
    };

    return [...filtered].sort((a, b) => {
      let va;
      let vb;
      if (sortKey === 'ledger_amount' || sortKey === 'confidence') {
        va = Number(a[sortKey] ?? 0);
        vb = Number(b[sortKey] ?? 0);
      } else if (sortKey === 'difference') {
        va = getNumericDiff(a);
        vb = getNumericDiff(b);
      } else {
        va = String(a[sortKey] ?? '').toLowerCase();
        vb = String(b[sortKey] ?? '').toLowerCase();
      }

      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [results, searchTerm, statusFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredAndSorted.slice(start, start + PAGE_SIZE);
  }, [filteredAndSorted, safePage]);

  const totalAmount = useMemo(
    () => filteredAndSorted.reduce((sum, r) => sum + Number(r.ledger_amount ?? 0), 0),
    [filteredAndSorted]
  );

  const totalDifference = useMemo(
    () =>
      filteredAndSorted.reduce((sum, r) => {
        if (r.amount_difference != null) return sum + Number(r.amount_difference);
        if (r.ledger_amount != null && r.bank_amount != null) {
          return sum + Math.abs(Number(r.ledger_amount) - Number(r.bank_amount));
        }
        return sum;
      }, 0),
    [filteredAndSorted]
  );

  const matchedCount = results.filter(
    (r) => r.status === 'MATCHED' || r.status === 'FUZZY_MATCHED'
  ).length;
  const exceptionCount = results.length - matchedCount;

  return (
    <div className="space-y-6">
      <MockBanner visible={isFallback} />

      {/* Header & Controls */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            Transaction register
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
            Reconciliation ledger
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1 tabular-nums">
            {filteredAndSorted.length} of {results.length} records · {matchedCount} matched · {exceptionCount} exceptions
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            placeholder="Search reference or vendor..."
            aria-label="Search transactions"
            className="bg-[var(--bg-input)] border border-[var(--border)] rounded-full px-4 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] w-full sm:w-56"
          />

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
            className="bg-[var(--bg-input)] border border-[var(--border)] rounded-full px-4 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          >
            <option value="ALL">All statuses</option>
            <option value="MATCHED_GROUP">All matched</option>
            <option value="EXCEPTIONS_GROUP">All exceptions</option>
            <option value="MATCHED">Exact match</option>
            <option value="FUZZY_MATCHED">Fuzzy match</option>
            <option value="AMOUNT_MISMATCH">Amount mismatch</option>
            <option value="DATE_MISMATCH">Date mismatch</option>
            <option value="MISSING_BANK_RECORD">Missing bank</option>
            <option value="DUPLICATE">Duplicate</option>
            <option value="UNRESOLVED">Unresolved</option>
          </select>

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="px-4 py-2 rounded-full border border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-sm font-medium text-[var(--text-primary)] transition-colors disabled:opacity-50 focus-ring"
          >
            Refresh
          </button>
        </div>
      </section>

      {/* Ledger Table */}
      {loading ? (
        <LedgerTableSkeleton rows={8} />
      ) : (
        <>
          <TransactionTable
            data={paginatedRows}
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={handleSort}
            totalAmount={totalAmount}
            totalDifference={totalDifference}
            decisions={decisions}
          />

          {/* Pagination */}
          {filteredAndSorted.length > PAGE_SIZE && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-xs text-[var(--text-muted)] tabular-nums">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredAndSorted.length)} of{' '}
                {filteredAndSorted.length}
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-40 focus-ring"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const num = idx + 1;
                  const active = num === safePage;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPage(num)}
                      className={`w-8 h-8 rounded-full text-xs font-semibold tabular-nums border transition-colors focus-ring ${
                        active
                          ? 'bg-[var(--accent)] text-[var(--text-on-accent)] border-[var(--accent)]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border)] hover:bg-[var(--bg-hover)]'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-40 focus-ring"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
