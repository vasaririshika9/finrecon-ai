// FinRecon AI — Deterministic offline fallback dataset (mirrors seeded backend baseline)

export const fallbackMetrics = {
  total_records: 60,
  exact_matches: 40,
  fuzzy_matches: 8,
  matched_records: 48,
  amount_mismatches: 4,
  date_mismatches: 3,
  missing_records: 3,
  duplicates: 2,
  unresolved_exceptions: 2,
  match_rate: 80.0,
};

const BASE_VENDORS = [
  { vendor: "Office Supplies Co", amount: 1590.12, date: "2026-08-24" },
  { vendor: "Uber", amount: 600.25, date: "2026-08-05" },
  { vendor: "Tata Communications", amount: 3963.37, date: "2026-08-24" },
  { vendor: "Amazon India", amount: 5120.4, date: "2026-08-03" },
  { vendor: "Microsoft Azure", amount: 11840.0, date: "2026-08-07" },
  { vendor: "Google Cloud", amount: 7940.5, date: "2026-08-11" },
  { vendor: "Swiggy", amount: 785.0, date: "2026-08-14" },
  { vendor: "Zomato", amount: 920.8, date: "2026-08-16" },
  { vendor: "Adobe Systems", amount: 3480.0, date: "2026-08-18" },
  { vendor: "Netflix", amount: 649.0, date: "2026-08-20" },
  { vendor: "AWS", amount: 9650.25, date: "2026-08-21" },
  { vendor: "Razorpay", amount: 2450.0, date: "2026-08-27" },
];

const FUZZY_SAMPLES = [
  ["Amazon India", "AMAZON PAY INDIA", 5140.0, "2026-08-04", 86.2],
  ["Microsoft Azure", "MS AZURE SERVICES", 12180.0, "2026-08-06", 88.8],
  ["Google Cloud", "GOOGLE *CLOUD", 8110.0, "2026-08-09", 93.4],
  ["Swiggy", "SWIGGY ONLINE", 815.5, "2026-08-12", 85.0],
  ["Uber", "UBER* TRIP", 645.0, "2026-08-15", 84.5],
  ["Zomato", "ZOMATO LTD", 960.0, "2026-08-17", 89.2],
  ["Adobe Systems", "ADOBE INC", 3520.0, "2026-08-19", 87.4],
  ["Netflix", "NETFLIX.COM", 649.0, "2026-08-23", 91.0],
];

function nextDay(isoDate, days = 1) {
  const dt = new Date(`${isoDate}T00:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

function buildFallbackResults() {
  const rows = [];

  for (let i = 0; i < 40; i += 1) {
    const sample = BASE_VENDORS[i % BASE_VENDORS.length];
    const amt = Number((sample.amount + (i % 5) * 17.25).toFixed(2));
    const date = sample.date;
    rows.push({
      transaction_id: `TXN${String(i + 1).padStart(3, "0")}`,
      ledger_vendor: sample.vendor,
      ledger_amount: amt,
      ledger_date: date,
      bank_vendor: sample.vendor,
      bank_amount: amt,
      bank_date: date,
      gateway_merchant: sample.vendor,
      gateway_net_amount: Number((amt * 0.99).toFixed(2)),
      gateway_settlement_date: nextDay(date, 1),
      status: "MATCHED",
      confidence: 100.0,
      requires_human_review: false,
      amount_difference: null,
      date_difference_days: null,
      fuzzy_score: 100.0,
      notes: null,
    });
  }

  FUZZY_SAMPLES.forEach(([vendor, bankVendor, amt, date, conf], idx) => {
    rows.push({
      transaction_id: `TXN${String(41 + idx).padStart(3, "0")}`,
      ledger_vendor: vendor,
      ledger_amount: amt,
      ledger_date: date,
      bank_vendor: bankVendor,
      bank_amount: amt,
      bank_date: date,
      gateway_merchant: vendor,
      gateway_net_amount: Number((amt * 0.99).toFixed(2)),
      gateway_settlement_date: nextDay(date, 1),
      status: "FUZZY_MATCHED",
      confidence: conf,
      requires_human_review: false,
      amount_difference: null,
      date_difference_days: null,
      fuzzy_score: conf,
      notes: `Fuzzy matched vendor with similarity ${conf}%.`,
    });
  });

  const amountMismatches = [
    ["TXN049", "Microsoft Azure", "MS AZURE SERVICES", 11105.09, 10955.09, "2026-08-22", 150.0, 63.9],
    ["TXN050", "Google Cloud", "GOOGLE *CLOUD", 8529.73, 8329.73, "2026-08-25", 200.0, 67.2],
    ["TXN051", "AWS", "AMAZON WEB SERVICES", 9901.74, 9751.74, "2026-08-10", 150.0, 59.4],
    ["TXN052", "Tata Communications", "TATA COMM LTD", 4612.4, 4362.4, "2026-08-13", 250.0, 61.5],
  ];
  amountMismatches.forEach(([id, lv, bv, la, ba, d, diff, conf]) => {
    rows.push({
      transaction_id: id,
      ledger_vendor: lv,
      ledger_amount: la,
      ledger_date: d,
      bank_vendor: bv,
      bank_amount: ba,
      bank_date: d,
      gateway_merchant: lv,
      gateway_net_amount: Number((la * 0.99).toFixed(2)),
      gateway_settlement_date: nextDay(d, 1),
      status: "AMOUNT_MISMATCH",
      confidence: conf,
      requires_human_review: true,
      amount_difference: diff,
      date_difference_days: null,
      fuzzy_score: 88.0,
      notes: `Ledger: ${la}, Bank: ${ba}, Difference: ${diff}`,
    });
  });

  const dateMismatches = [
    ["TXN053", "Razorpay", 2540.0, "2026-08-05", "2026-08-13", 8, 74.0],
    ["TXN054", "Office Supplies Co", 1810.5, "2026-08-08", "2026-08-15", 7, 74.0],
    ["TXN055", "Adobe Systems", 3499.0, "2026-08-11", "2026-08-20", 9, 74.0],
  ];
  dateMismatches.forEach(([id, v, amt, ld, bd, days, conf]) => {
    rows.push({
      transaction_id: id,
      ledger_vendor: v,
      ledger_amount: amt,
      ledger_date: ld,
      bank_vendor: v,
      bank_amount: amt,
      bank_date: bd,
      gateway_merchant: v,
      gateway_net_amount: Number((amt * 0.99).toFixed(2)),
      gateway_settlement_date: nextDay(bd, 1),
      status: "DATE_MISMATCH",
      confidence: conf,
      requires_human_review: true,
      amount_difference: null,
      date_difference_days: days,
      fuzzy_score: 100.0,
      notes: `Ledger date: ${ld}, Bank date: ${bd}, Difference: ${days} days`,
    });
  });

  const missingRows = [
    ["TXN056", "Netflix", 649.0, "2026-08-26"],
    ["TXN057", "Zomato", 955.0, "2026-08-28"],
    ["TXN058", "Swiggy", 812.0, "2026-08-29"],
  ];
  missingRows.forEach(([id, v, amt, d]) => {
    rows.push({
      transaction_id: id,
      ledger_vendor: v,
      ledger_amount: amt,
      ledger_date: d,
      bank_vendor: null,
      bank_amount: null,
      bank_date: null,
      gateway_merchant: null,
      gateway_net_amount: null,
      gateway_settlement_date: null,
      status: "MISSING_BANK_RECORD",
      confidence: 30.0,
      requires_human_review: true,
      amount_difference: null,
      date_difference_days: null,
      fuzzy_score: null,
      notes: "Transaction in ledger has no matching record in bank statement.",
    });
  });

  const unresolvedRows = [
    ["TXN059", "Google Cloud", "GOOGLE *CLOUD", 8120.0, 8620.0, "2026-08-04", "2026-08-19", 500.0, 15],
    ["TXN060", "Tata Communications", "TATA COMM LTD", 4420.0, 4920.0, "2026-08-06", "2026-08-21", 500.0, 15],
  ];
  unresolvedRows.forEach(([id, lv, bv, la, ba, ld, bd, adiff, ddiff]) => {
    rows.push({
      transaction_id: id,
      ledger_vendor: lv,
      ledger_amount: la,
      ledger_date: ld,
      bank_vendor: bv,
      bank_amount: ba,
      bank_date: bd,
      gateway_merchant: null,
      gateway_net_amount: null,
      gateway_settlement_date: null,
      status: "UNRESOLVED",
      confidence: 35.0,
      requires_human_review: true,
      amount_difference: adiff,
      date_difference_days: ddiff,
      fuzzy_score: 88.0,
      notes: "Vendor matched but both amount and date differ significantly.",
    });
  });

  const duplicateRows = [
    ["DUP-BNK1059", "Office Supplies Co", 1590.12, "2026-08-24", "BNK1059"],
    ["DUP-BNK1060", "Uber", 600.25, "2026-08-05", "BNK1060"],
  ];
  duplicateRows.forEach(([id, bv, amt, d, ref]) => {
    rows.push({
      transaction_id: id,
      ledger_vendor: "(no ledger match)",
      ledger_amount: amt,
      ledger_date: d,
      bank_vendor: bv,
      bank_amount: amt,
      bank_date: d,
      gateway_merchant: null,
      gateway_net_amount: null,
      gateway_settlement_date: null,
      status: "DUPLICATE",
      confidence: 20.0,
      requires_human_review: true,
      amount_difference: null,
      date_difference_days: null,
      fuzzy_score: null,
      notes: `Duplicate transaction identified in bank statement (${ref})`,
    });
  });

  return rows;
}

export const fallbackResults = buildFallbackResults();
export const fallbackExceptions = fallbackResults.filter((r) => r.requires_human_review);
