// FinRecon AI — Minimal airy sticky header with theme toggle & backend status
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../services/api';
import { useTheme } from '../hooks/useTheme';

const ROUTE_TITLES = {
  '/': 'Dashboard',
  '/reconciliation': 'Reconciliation Ledger',
  '/exceptions': 'Exception Review',
  '/ai-insights': 'AI Insights',
};

export default function Header({ onOpenMenu }) {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [status, setStatus] = useState('Checking');

  useEffect(() => {
    let mounted = true;
    api.checkHealth().then((res) => {
      if (!mounted) return;
      setStatus(res.status === 'offline' ? 'Offline' : 'Connected');
    });
    return () => {
      mounted = false;
    };
  }, []);

  const title = ROUTE_TITLES[location.pathname] || 'Dashboard';
  const isConnected = status === 'Connected';

  return (
    <header className="h-16 bg-[var(--bg-surface)] border-b border-[var(--border)] flex items-center justify-between px-4 sm:px-8 sticky top-0 z-20">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMenu}
          className="lg:hidden px-3 py-1.5 rounded-full border border-[var(--border)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] focus-ring"
          aria-label="Open navigation menu"
        >
          Menu
        </button>
        <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
          {title}
        </span>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <span
          className="px-3 py-1 rounded-full text-xs font-medium border"
          style={
            isConnected
              ? {
                  color: 'var(--status-matched)',
                  backgroundColor: 'var(--status-matched-bg)',
                  borderColor: 'var(--status-matched-border)',
                }
              : {
                  color: 'var(--status-review)',
                  backgroundColor: 'var(--status-review-bg)',
                  borderColor: 'var(--status-review-border)',
                }
          }
        >
          {isConnected ? 'API Connected' : 'API Offline'}
        </span>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          className="px-3.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-page)] hover:bg-[var(--bg-hover)] text-xs font-semibold text-[var(--text-primary)] transition-colors focus-ring"
        >
          {theme === 'dark' ? 'Light theme' : 'Dark theme'}
        </button>
      </div>
    </header>
  );
}
