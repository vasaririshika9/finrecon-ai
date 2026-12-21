// FinRecon AI — 4 minimal Recharts visualizations driven strictly by CSS variables
import React, { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  Cell,
} from 'recharts';

function readChartColors() {
  if (typeof window === 'undefined') return {};
  const styles = getComputedStyle(document.documentElement);
  const v = (name) => styles.getPropertyValue(name).trim();
  return {
    bgSurface: v('--bg-surface'),
    border: v('--border'),
    borderStrong: v('--border-strong'),
    textPrimary: v('--text-primary'),
    textSecondary: v('--text-secondary'),
    textMuted: v('--text-muted'),
    accent: v('--accent'),
    matched: v('--status-matched'),
    fuzzy: v('--status-fuzzy'),
    review: v('--status-review'),
    exception: v('--status-exception'),
    neutral: v('--chart-neutral'),
  };
}

export default function DashboardCharts({ metrics, results = [] }) {
  const [colors, setColors] = useState(() => readChartColors());

  useEffect(() => {
    const sync = () => setColors(readChartColors());
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'style'],
    });
    return () => observer.disconnect();
  }, []);

  const distributionSegments = useMemo(() => {
    if (!metrics) return [];
    return [
      { key: 'exact', label: 'Exact match', value: metrics.exact_matches ?? 0, color: colors.matched },
      { key: 'fuzzy', label: 'Fuzzy match', value: metrics.fuzzy_matches ?? 0, color: colors.fuzzy },
      { key: 'amount', label: 'Amount mismatch', value: metrics.amount_mismatches ?? 0, color: colors.review },
      { key: 'date', label: 'Date mismatch', value: metrics.date_mismatches ?? 0, color: colors.borderStrong },
      { key: 'missing', label: 'Missing bank', value: metrics.missing_records ?? 0, color: colors.exception },
      { key: 'duplicate', label: 'Duplicate', value: metrics.duplicates ?? 0, color: colors.neutral },
      { key: 'unresolved', label: 'Unresolved', value: metrics.unresolved_exceptions ?? 0, color: colors.textPrimary },
    ];
  }, [metrics, colors]);

  const stackedRow = useMemo(() => {
    const obj = { name: 'Batch' };
    distributionSegments.forEach((seg) => {
      obj[seg.key] = seg.value;
    });
    return [obj];
  }, [distributionSegments]);

  const exceptionsByType = useMemo(() => {
    if (!metrics) return [];
    return [
      { type: 'Amount', count: metrics.amount_mismatches ?? 0, color: colors.review },
      { type: 'Date', count: metrics.date_mismatches ?? 0, color: colors.review },
      { type: 'Missing', count: metrics.missing_records ?? 0, color: colors.exception },
      { type: 'Duplicate', count: metrics.duplicates ?? 0, color: colors.exception },
      { type: 'Unresolved', count: metrics.unresolved_exceptions ?? 0, color: colors.exception },
    ];
  }, [metrics, colors]);

  const matchRateSeries = useMemo(() => {
    const ledgerRows = (results || []).filter((r) => r.status !== 'DUPLICATE' && r.ledger_date);
    if (ledgerRows.length === 0) {
      return [{ date: 'Current batch', matchRate: metrics?.match_rate ?? 0, total: metrics?.total_records ?? 0 }];
    }

    const byWeekOrDay = new Map();
    ledgerRows.forEach((r) => {
      const d = String(r.ledger_date).slice(0, 10);
      const entry = byWeekOrDay.get(d) || { date: d, matched: 0, total: 0 };
      entry.total += 1;
      if (r.status === 'MATCHED' || r.status === 'FUZZY_MATCHED') {
        entry.matched += 1;
      }
      byWeekOrDay.set(d, entry);
    });

    return Array.from(byWeekOrDay.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((item) => ({
        date: item.date.slice(5),
        matchRate: Number(((item.matched / item.total) * 100).toFixed(1)),
        total: item.total,
      }));
  }, [results, metrics]);

  const confidenceBands = useMemo(() => {
    const rows = results && results.length > 0 ? results : [];
    let high = 0;
    let medium = 0;
    let low = 0;

    if (rows.length > 0) {
      rows.forEach((r) => {
        const c = Number(r.confidence ?? 0);
        if (c >= 75) high += 1;
        else if (c >= 50) medium += 1;
        else low += 1;
      });
    } else if (metrics) {
      high = (metrics.exact_matches ?? 0) + (metrics.fuzzy_matches ?? 0);
      medium = (metrics.amount_mismatches ?? 0) + (metrics.date_mismatches ?? 0);
      low =
        (metrics.missing_records ?? 0) +
        (metrics.duplicates ?? 0) +
        (metrics.unresolved_exceptions ?? 0);
    }

    return [
      { band: 'High (75–100%)', count: high, color: colors.matched },
      { band: 'Medium (50–74%)', count: medium, color: colors.review },
      { band: 'Low (<50%)', count: low, color: colors.exception },
    ];
  }, [results, metrics, colors]);

  const tooltipStyle = {
    backgroundColor: colors.bgSurface,
    borderColor: colors.border,
    borderWidth: '1px',
    borderRadius: '12px',
    color: colors.textPrimary,
    fontSize: '12px',
    boxShadow: 'none',
  };

  if (!metrics) return null;

  return (
    <div className="space-y-6">
      {/* 1. Thin stacked distribution bar with text legend */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              Batch distribution
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Proportional breakdown across matched records and discrepancy classes
            </p>
          </div>
          <span className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
            {metrics.total_records ?? 0} ledger + {metrics.duplicates ?? 0} duplicate lines
          </span>
        </div>

        <div className="h-10 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={stackedRow}
              layout="vertical"
              margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
              barSize={14}
            >
              <XAxis type="number" hide domain={[0, 'dataMax']} />
              <YAxis type="category" dataKey="name" hide />
              <Tooltip contentStyle={tooltipStyle} cursor={false} />
              {distributionSegments.map((seg) =>
                seg.value > 0 ? (
                  <Bar
                    key={seg.key}
                    dataKey={seg.key}
                    name={seg.label}
                    stackId="dist"
                    fill={seg.color}
                    isAnimationActive={false}
                  />
                ) : null
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Text legend (thin ruled bars, no colored dots) */}
        <div className="mt-4 pt-4 border-t border-[var(--border)] flex flex-wrap gap-x-6 gap-y-2">
          {distributionSegments.map((seg) => (
            <div key={seg.key} className="flex items-center gap-2 text-xs">
              <span
                className="inline-block w-3.5 h-1 rounded-sm"
                style={{ backgroundColor: seg.color }}
                aria-hidden="true"
              />
              <span className="text-[var(--text-secondary)]">{seg.label}</span>
              <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                {seg.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 2, 3, 4. Three minimal charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 2: Exceptions by type */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-6">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Exceptions by type
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5 mb-5">
            Items quarantined for human audit
          </p>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={exceptionsByType} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
                <XAxis
                  dataKey="type"
                  axisLine={{ stroke: colors.border }}
                  tickLine={false}
                  tick={{ fill: colors.textMuted, fontSize: 11 }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: colors.textMuted, fontSize: 11 }}
                />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: colors.border, opacity: 0.25 }} />
                <Bar dataKey="count" name="Records" radius={[6, 6, 0, 0]} barSize={26}>
                  {exceptionsByType.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Match rate by transaction date */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-6">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Match rate by date
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5 mb-5">
            Daily resolution percentage across batch window
          </p>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={matchRateSeries} margin={{ top: 6, right: 8, left: -20, bottom: 0 }}>
                <XAxis
                  dataKey="date"
                  axisLine={{ stroke: colors.border }}
                  tickLine={false}
                  tick={{ fill: colors.textMuted, fontSize: 11 }}
                  minTickGap={18}
                />
                <YAxis
                  domain={[0, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: colors.textMuted, fontSize: 11 }}
                  unit="%"
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [`${value}%`, 'Match rate']}
                />
                <Area
                  type="monotone"
                  dataKey="matchRate"
                  stroke={colors.accent}
                  strokeWidth={2}
                  fill={colors.accent}
                  fillOpacity={0.12}
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Confidence bands */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-6">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Confidence bands
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5 mb-5">
            Auto-resolved vs suggested vs escalated
          </p>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={confidenceBands}
                layout="vertical"
                margin={{ top: 6, right: 16, left: 10, bottom: 0 }}
              >
                <XAxis
                  type="number"
                  axisLine={{ stroke: colors.border }}
                  tickLine={false}
                  tick={{ fill: colors.textMuted, fontSize: 11 }}
                />
                <YAxis
                  type="category"
                  dataKey="band"
                  width={106}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: colors.textSecondary, fontSize: 11 }}
                />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: colors.border, opacity: 0.25 }} />
                <Bar dataKey="count" name="Transactions" radius={[0, 6, 6, 0]} barSize={20}>
                  {confidenceBands.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
