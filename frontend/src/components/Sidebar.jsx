// FinRecon — Minimal airy sidebar (desktop fixed rail, mobile drawer)
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { name: 'Dashboard', path: '/', subtitle: 'Overview & audit' },
  { name: 'Reconciliation', path: '/reconciliation', subtitle: 'Full ledger' },
  { name: 'Exceptions', path: '/exceptions', subtitle: 'Review queue' },
  { name: 'Insights', path: '/ai-insights', subtitle: 'Controller chat' },
  { name: 'AI Assistant', path: '/ai-assistant', subtitle: 'Ask your controller' },
  { name: 'Profile', path: '/profile', subtitle: 'Account & security' },
];

export default function Sidebar({ mobileOpen = false, onClose }) {
  const { logout } = useAuth();
  const [logoutError, setLogoutError] = React.useState('');

  const handleLogout = async () => {
    setLogoutError('');
    try {
      await logout();
      onClose?.();
    } catch {
      setLogoutError('Could not securely end your session. Please try again.');
    }
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 lg:hidden"
          style={{ backgroundColor: 'var(--backdrop)' }}
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`w-64 bg-[var(--bg-surface)] h-screen fixed left-0 top-0 border-r border-[var(--border)] flex flex-col justify-between z-40 transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        aria-label="Primary Navigation"
      >
        <div>
          <div className="px-6 py-7 border-b border-[var(--border)] flex items-center justify-between">
            <div>
              <p className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
                FinRecon
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Finance Controller
              </p>
            </div>
            {mobileOpen && (
              <button
                type="button"
                onClick={onClose}
                className="lg:hidden px-2.5 py-1 rounded-full text-xs font-medium border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] focus-ring"
              >
                Close
              </button>
            )}
          </div>

          <nav className="px-3 py-5 space-y-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `block px-4 py-3 rounded-xl transition-colors focus-ring ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] border border-transparent'
                  }`
                }
              >
                <div className="text-sm font-semibold">{link.name}</div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5">{link.subtitle}</div>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="px-4 py-5 border-t border-[var(--border)]">
          {logoutError && (
            <p className="mb-3 text-xs leading-relaxed text-[var(--status-exception)]" role="alert">
              {logoutError}
            </p>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full px-4 py-3 rounded-xl text-left text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors focus-ring"
          >
            Logout
          </button>
          <p className="px-2 pt-4 text-xs text-[var(--text-muted)] leading-relaxed">
            Uncertain matches are separated for human review rather than forced.
          </p>
        </div>
      </aside>
    </>
  );
}
