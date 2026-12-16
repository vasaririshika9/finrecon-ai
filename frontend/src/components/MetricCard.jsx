// FinRecon AI
import React from 'react';

export default function MetricCard({
  title,
  value,
  icon: Icon,
  tone = 'neutral',
}) {
  const isGold = tone === 'accent' || tone === 'warning';

  return (
    <div className="bg-[var(--color-bg-card)] p-6 rounded-xl border border-[var(--color-border)] flex items-center gap-4 hover:border-[var(--color-accent)] transition-colors shadow-lg">
      <div
        className={`p-4 rounded-lg border ${
          isGold
            ? 'bg-[var(--color-accent)] text-[var(--color-text-on-accent)] border-[var(--color-accent)]'
            : 'bg-[var(--color-bg-main)] text-[var(--color-text-primary)] border-[var(--color-border)]'
        }`}
      >
        <Icon size={24} />
      </div>
      <div>
        <p className="text-sm text-[var(--color-text-secondary)] font-medium">{title}</p>
        <p className="text-2xl font-bold text-[var(--color-text-primary)] mt-1">{value}</p>
      </div>
    </div>
  );
}
