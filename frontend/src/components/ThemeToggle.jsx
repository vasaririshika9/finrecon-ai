// FinRecon AI
import React, { useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { loadSavedTheme, THEME_PRESETS, toggleTheme } from '../utils/theme';

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => loadSavedTheme());

  const handleToggle = () => {
    const next = toggleTheme(theme);
    setTheme(next);
  };

  const preset = THEME_PRESETS.find((item) => item.id === theme.presetId);
  const isLight = preset?.isLight === true;

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={`Switch to ${isLight ? 'dark' : 'light'} theme`}
      title={`Switch to ${isLight ? 'Dark (Obsidian/Gold)' : 'Light (Alabaster/Gold)'} Mode`}
      className="flex items-center gap-2 px-3.5 py-2 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-main)] hover:bg-[var(--color-bg-hover)] text-[var(--color-text-primary)] transition-colors text-sm font-medium"
    >
      {isLight ? (
        <>
          <Moon size={16} className="text-[var(--color-text-primary)]" />
          <span className="hidden sm:inline">Dark Mode</span>
        </>
      ) : (
        <>
          <Sun size={16} className="text-[var(--color-accent)]" />
          <span className="hidden sm:inline">Light Mode</span>
        </>
      )}
    </button>
  );
}
