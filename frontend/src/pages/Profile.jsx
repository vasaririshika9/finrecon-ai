import React, { useState } from 'react';
import { LogOut, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, logout } = useAuth();
  const [logoutError, setLogoutError] = useState('');
  const username = user?.username || 'Authenticated user';

  const handleLogout = async () => {
    setLogoutError('');
    try {
      await logout();
    } catch {
      setLogoutError('Could not securely end your session. Please try again.');
    }
  };

  return (
    <div className="max-w-3xl space-y-8">
      <header className="pb-6 border-b border-[var(--border)]">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
          Account
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
          Profile
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Your authenticated FinRecon workspace identity.
        </p>
      </header>

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <UserRound size={23} />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[var(--text-muted)]">Signed in as</p>
            <h2 className="mt-1 break-all text-lg font-semibold text-[var(--text-primary)]">
              {username}
            </h2>
          </div>
        </div>

        <div className="mt-7 flex items-start gap-3 rounded-xl border border-[var(--status-matched-border)] bg-[var(--status-matched-bg)] p-4">
          <ShieldCheck className="mt-0.5 shrink-0 text-[var(--status-matched)]" size={18} />
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">Session protected</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              Your session is managed by the FinRecon backend. Your password is never saved in this browser.
            </p>
          </div>
        </div>

        {logoutError && (
          <p className="mt-5 text-sm text-[var(--status-exception)]" role="alert">
            {logoutError}
          </p>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="mt-7 inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-ring"
        >
          <LogOut size={16} />
          Log out
        </button>
      </section>
    </div>
  );
}
