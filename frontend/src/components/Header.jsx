// FinRecon — Minimal airy sticky header with theme toggle
import React from 'react';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';

const ROUTE_TITLES = {
  '/': 'Dashboard',
  '/reconciliation': 'Reconciliation Ledger',
  '/exceptions': 'Exception Review',
  '/ai-insights': 'Insights',
};

export default function Header({ onOpenMenu }) {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const title = ROUTE_TITLES[location.pathname] || 'Dashboard';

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
