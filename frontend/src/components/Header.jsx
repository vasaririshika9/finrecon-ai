// FinRecon AI
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../services/api';
import ThemeToggle from './ThemeToggle';

export default function Header() {
  const location = useLocation();
  const [status, setStatus] = useState('Checking...');

  useEffect(() => {
    api.checkHealth().then(res => setStatus(res.status === 'offline' ? 'Offline (Mock Mode)' : 'System Operational'));
  }, []);

  const titles = {
    '/': { title: 'Dashboard', desc: 'Overview of reconciliation metrics and system status.' },
    '/reconciliation': { title: 'Reconciliation Hub', desc: 'Inspect all transaction matches and discrepancies.' },
    '/exceptions': { title: 'Exceptions', desc: 'Transactions requiring human review and intervention.' },
    '/ai-insights': { title: 'AI Insights', desc: 'Intelligent analysis and automated recommendations.' },
  };
  const current = titles[location.pathname] || titles['/'];
  const isHealthy = status.includes('Operational');

  return (
    <header className="h-20 bg-[var(--color-bg-card)] border-b border-[var(--color-border)] flex items-center justify-between px-8 sticky top-0 z-20 transition-colors">
      <div>
        <h2 className="text-xl font-bold text-[var(--color-text-primary)]">{current.title}</h2>
        <p className="text-sm text-[var(--color-text-secondary)]">{current.desc}</p>
      </div>
      <div className="flex items-center gap-3">
        <ThemeToggle />
        <div
          className={`flex items-center gap-2 px-4 py-2 rounded-full border ${
            isHealthy
              ? 'bg-[var(--color-bg-main)] border-[var(--color-border)] text-[var(--color-text-primary)]'
              : 'bg-[var(--color-accent)] border-[var(--color-border)] text-[var(--color-text-on-accent)]'
          }`}
        >
          <span
            className="w-2.5 h-2.5 rounded-full animate-pulse border border-[var(--color-border)]"
            style={{ backgroundColor: isHealthy ? 'var(--color-accent)' : 'var(--color-text-on-accent)' }}
          ></span>
          <span className="text-sm font-semibold">{status}</span>
        </div>
      </div>
    </header>
  );
}
