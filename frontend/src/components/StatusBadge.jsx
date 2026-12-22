// FinRecon AI — Semantic status pill (green = matched, blue = fuzzy, amber = needs review, red = exception)
import React from 'react';

const LABELS = {
  MATCHED: 'Matched',
  FUZZY_MATCHED: 'Fuzzy match',
  AMOUNT_MISMATCH: 'Needs review',
  DATE_MISMATCH: 'Needs review',
  MISSING_BANK_RECORD: 'Exception',
  DUPLICATE: 'Exception',
  UNRESOLVED: 'Exception',
  APPROVED: 'Matched',
  MARKED_EXCEPTION: 'Exception',
};

function getTokenStyle(status, decision) {
  if (decision === 'APPROVED' || status === 'MATCHED') {
    return {
      color: 'var(--status-matched)',
      backgroundColor: 'var(--status-matched-bg)',
      borderColor: 'var(--status-matched-border)',
    };
  }
  if (decision === 'EXCEPTION') {
    return {
      color: 'var(--status-exception)',
      backgroundColor: 'var(--status-exception-bg)',
      borderColor: 'var(--status-exception-border)',
    };
  }
  if (status === 'FUZZY_MATCHED') {
    return {
      color: 'var(--status-fuzzy)',
      backgroundColor: 'var(--status-fuzzy-bg)',
      borderColor: 'var(--status-fuzzy-border)',
    };
  }
  if (status === 'AMOUNT_MISMATCH' || status === 'DATE_MISMATCH') {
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
}

export default function StatusBadge({ status = 'UNRESOLVED', decision = null, showRawCode = false }) {
  const displayLabel =
    decision === 'APPROVED'
      ? 'Approved match'
      : decision === 'EXCEPTION'
        ? 'Marked exception'
        : showRawCode
          ? status
          : LABELS[status] || status;

  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap"
      style={getTokenStyle(status, decision)}
    >
      {displayLabel}
    </span>
  );
}
