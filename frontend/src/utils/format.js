// FinRecon AI — Shared formatting helpers (tabular currency, differences, reasons)

export function formatMoney(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '—';
  }
  return `₹${Number(value).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDifference(row) {
  if (!row) return '—';
  if (row.amount_difference != null) {
    return formatMoney(row.amount_difference);
  }
  if (row.date_difference_days != null) {
    return `${row.date_difference_days}d gap`;
  }
  if (row.ledger_amount != null && row.bank_amount != null) {
    const diff = Math.abs(Number(row.ledger_amount) - Number(row.bank_amount));
    return diff > 0.005 ? formatMoney(diff) : '—';
  }
  return '—';
}

export function formatSourceSummary(row) {
  const sources = ['Ledger'];
  if (row?.bank_vendor || row?.bank_amount != null) sources.push('Bank');
  if (row?.gateway_merchant || row?.gateway_net_amount != null) sources.push('Gateway');
  return sources.join(' · ');
}

export function getOneSentenceReason(row) {
  if (!row) return 'Flagged for controller verification.';
  if (row.notes) {
    const trimmed = String(row.notes).trim();
    return trimmed.endsWith('.') ? trimmed : `${trimmed}.`;
  }
  switch (row.status) {
    case 'AMOUNT_MISMATCH':
      return 'Vendor matched, but the ledger and bank amounts differ beyond the 1% tolerance.';
    case 'DATE_MISMATCH':
      return 'Amount and vendor match, but the bank clearing date exceeds the 3-day window.';
    case 'MISSING_BANK_RECORD':
      return 'This ledger entry has no corresponding debit record in the bank statement.';
    case 'DUPLICATE':
      return 'Bank statement contains a repeated entry with the same vendor, amount, and date.';
    case 'UNRESOLVED':
      return 'Vendor matches weakly, while both the transaction amount and date differ significantly.';
    default:
      return 'Discrepancy exceeds tolerance limits and requires controller review.';
  }
}
