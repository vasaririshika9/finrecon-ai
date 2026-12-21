// FinRecon AI — Theme hook (light default, dark via [data-theme="dark"])
import { useEffect, useState, useCallback } from "react";

export const THEME_STORAGE_KEY = "finrecon_theme_mode";
export const DEFAULT_THEME = "light";

export function loadSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "dark" ? "dark" : "light";
  } catch {
    return DEFAULT_THEME;
  }
}

export function applyTheme(theme = DEFAULT_THEME) {
  const next = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  document.documentElement.style.colorScheme = next;
  return next;
}

export function initTheme() {
  return applyTheme(loadSavedTheme());
}

export function useTheme() {
  const [theme, setTheme] = useState(() => loadSavedTheme());

  useEffect(() => {
    applyTheme(theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  return { theme, setTheme, toggleTheme, isDark: theme === "dark" };
}
