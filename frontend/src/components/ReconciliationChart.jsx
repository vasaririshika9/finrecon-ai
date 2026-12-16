// FinRecon AI
import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { readChartPalette } from '../utils/theme';

export default function ReconciliationChart({ data }) {
  const [palette, setPalette] = useState(() => readChartPalette());

  useEffect(() => {
    const refresh = () => setPalette(readChartPalette());
    refresh();

    const observer = new MutationObserver(refresh);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  if (!data) {
    return (
      <div className="h-64 flex items-center justify-center text-[var(--color-text-secondary)]">
        No reconciliation data available
      </div>
    );
  }

  const exact = data.exact_matches ?? data.matched ?? 0;
  const fuzzy = data.fuzzy_matches ?? data.fuzzy_matched ?? 0;
  const amtMismatch = data.amount_mismatches ?? 0;
  const dateMismatch = data.date_mismatches ?? 0;
  const missing = data.missing_records ?? 0;
  const dups = data.duplicates ?? 0;
  const unresolved = data.unresolved_exceptions ?? data.unresolved ?? 0;

  // Harmonized strictly with #FFFFFF, #F3F3F3, #F5BE00, #333333, #000000
  const chartData = [
    { name: 'Exact Match', value: exact, color: palette.isLight ? '#000000' : '#FFFFFF' },
    { name: 'Fuzzy Match', value: fuzzy, color: '#F5BE00' },
    { name: 'Amount Mismatch', value: amtMismatch, color: '#D9A700' },
    { name: 'Date Mismatch', value: dateMismatch, color: palette.isLight ? '#333333' : '#F3F3F3' },
    { name: 'Missing Bank', value: missing, color: palette.isLight ? '#F3F3F3' : '#000000' },
    { name: 'Duplicates', value: dups, color: '#525252' },
    { name: 'Unresolved', value: unresolved, color: '#1A1A1A' },
  ].filter((item) => item.value > 0);

  return (
    <div className="bg-[var(--color-bg-card)] p-6 rounded-xl border border-[var(--color-border)] shadow-lg h-96 flex flex-col transition-colors">
      <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-2">
        Reconciliation Distribution
      </h3>
      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              innerRadius={65}
              outerRadius={100}
              paddingAngle={3}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color}
                  stroke={palette.border}
                  strokeWidth={1.5}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: palette.bgCard,
                borderColor: palette.border,
                borderWidth: '1px',
                borderRadius: '8px',
                color: palette.textPrimary,
              }}
              itemStyle={{ color: palette.textPrimary }}
              labelStyle={{ color: palette.textPrimary, fontWeight: 600 }}
            />
            <Legend
              wrapperStyle={{
                fontSize: '12px',
                paddingTop: '8px',
                color: palette.textPrimary,
              }}
              formatter={(value) => (
                <span style={{ color: palette.textPrimary }}>{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
