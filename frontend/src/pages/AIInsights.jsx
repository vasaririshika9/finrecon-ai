// FinRecon AI — AI Insights & Finance Assistant Page
import React from 'react';
import AIAssistant from '../components/AIAssistant';
import MockBanner from '../components/MockBanner';
import { LedgerTableSkeleton } from '../components/Skeleton';
import { useReconciliationData } from '../hooks/useReconciliationData';

export default function AIInsights() {
  const { metrics, loading, isFallback } = useReconciliationData({ includeResults: false });

  const matchRate = metrics?.match_rate ?? 80.0;
  const fuzzyCount = metrics?.fuzzy_matches ?? 8;
  const exactCount = metrics?.exact_matches ?? 40;
  const amtCount = metrics?.amount_mismatches ?? 4;
  const dateCount = metrics?.date_mismatches ?? 3;
  const missingCount = metrics?.missing_records ?? 3;
  const dupCount = metrics?.duplicates ?? 2;

  const findings = [
    {
      title: 'Cloud vendor amount variances',
      tag: 'Needs review',
      tone: 'review',
      body: `Detected ${amtCount} amount mismatches primarily across cloud infrastructure vendors (Microsoft Azure, AWS, Google Cloud) where bank debits diverged by ₹150–₹250 from ledger estimates.`,
    },
    {
      title: 'Fuzzy vendor normalization',
      tag: 'Fuzzy match',
      tone: 'fuzzy',
      body: `RapidFuzz token-set normalization resolved ${fuzzyCount} bank descriptor variations (e.g., AMAZON PAY INDIA to Amazon India, MS AZURE SERVICES to Microsoft Azure) between 75% and 94% confidence.`,
    },
    {
      title: 'Honest exception quarantine',
      tag: 'Exception policy',
      tone: 'exception',
      body: `Overall match rate is ${Number(matchRate).toFixed(1)}% (${exactCount + fuzzyCount} resolved). Rather than forcing low-confidence pairs, ${missingCount} missing bank entries, ${dateCount} date gaps, and ${dupCount} duplicates remain isolated.`,
    },
  ];

  const getTagStyle = (tone) => {
    if (tone === 'fuzzy') {
      return {
        color: 'var(--status-fuzzy)',
        backgroundColor: 'var(--status-fuzzy-bg)',
        borderColor: 'var(--status-fuzzy-border)',
      };
    }
    if (tone === 'review') {
      return {
        color: 'var(--status-review)',
        backgroundColor: 'var(--status-review-bg)',
        borderColor: 'var(--status-review-border)',
      };
    }
    return {
      color: 'var(--status-exception)',
      backgroundColor: 'var(--status-exception-bg)',
      borderColor: 'var(--status-exception-border)',
    };
  };

  return (
    <div className="space-y-8">
      <MockBanner visible={isFallback} />

      <section className="pb-6 border-b border-[var(--border)]">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
          Controller intelligence
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
          AI Insights &amp; Q&amp;A
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Query the reconciliation report directly or review automated rule-based findings.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Chat with Finance Assistant */}
        <div className="lg:col-span-6">
          <AIAssistant />
        </div>

        {/* Right: Rule-based fallback insights & recommendations */}
        <div className="lg:col-span-6 space-y-6">
          {loading ? (
            <LedgerTableSkeleton rows={4} />
          ) : (
            <>
              <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
                  <div>
                    <h2 className="text-base font-semibold text-[var(--text-primary)]">
                      Automated controller findings
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Rule-based fallback insights derived from active batch metrics
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-medium">
                    Deterministic summary
                  </span>
                </div>

                <div className="space-y-3">
                  {findings.map((item) => (
                    <div
                      key={item.title}
                      className="p-4 rounded-xl border border-[var(--border)] bg-[var(--bg-page)]"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                          {item.title}
                        </h3>
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap"
                          style={getTagStyle(item.tone)}
                        >
                          {item.tag}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {item.body}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-6">
                <h2 className="text-base font-semibold text-[var(--text-primary)] mb-3">
                  Auditor action checklist
                </h2>
                <ul className="space-y-2.5 text-xs text-[var(--text-secondary)] leading-relaxed list-disc list-inside">
                  <li>
                    Reconcile vendor tax/FX adjustments of ₹150–₹250 on AWS, Azure, and Google Cloud invoices.
                  </li>
                  <li>
                    Confirm delayed clearing dates (6–10 day gaps) with the settlement bank for Razorpay, Office Supplies Co, and Adobe Systems.
                  </li>
                  <li>
                    Inspect the {dupCount} duplicate bank debits in the Exceptions deck and initiate chargeback or reversal tracking if confirmed.
                  </li>
                </ul>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
