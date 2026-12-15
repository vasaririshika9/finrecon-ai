// FinRecon AI
import React from 'react';

export default function MetricCard({ title, value, icon: Icon, color = 'text-brand-blue', bg = 'bg-brand-blue/10' }) {
  return (
    <div className="bg-dark-800 p-6 rounded-xl border border-dark-700 flex items-center gap-4 hover:border-brand-blue/40 transition-colors shadow-lg">
      <div className={`p-4 rounded-lg ${bg} ${color}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-sm text-ink-muted font-medium">{title}</p>
        <p className="text-2xl font-bold text-ink mt-1">{value}</p>
      </div>
    </div>
  );
}