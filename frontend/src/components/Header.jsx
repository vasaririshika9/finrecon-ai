// FinRecon — Minimal airy sticky header with theme toggle
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../context/AuthContext';

const ROUTE_TITLES = {
  '/': 'Dashboard',
  '/reconciliation': 'Reconciliation Ledger',
  '/exceptions': 'Exception Review',
  '/ai-insights': 'Insights',
  '/ai-assistant': 'AI Assistant',
  '/profile': 'Profile',
};

export default function Header({ onOpenMenu }) {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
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
        <Link
          to="/profile"
          aria-label={`Profile: ${user?.username || 'Account'}`}
          className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-page)] text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] focus-ring"
        >
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
            {(user?.username || '?').slice(0, 1).toUpperCase()}
          </span>
          <span className="max-w-[70px] truncate sm:max-w-none">
            {user?.username || 'Account'}
          </span>
        </Link>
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
