// FinRecon AI Theme Helpers (optional UI overrides over index.css :root)

export const THEME_STORAGE_KEY = "finrecon_theme_v2";
export const DEFAULT_PRESET_ID = "css-default";

const CSS_VAR_KEYS = [
  "--color-bg-main",
  "--color-bg-sidebar",
  "--color-bg-card",
  "--color-bg-hover",
  "--color-border",
  "--color-text-primary",
  "--color-text-secondary",
  "--color-accent",
  "--color-accent-hover",
  "--color-success",
  "--color-warning",
  "--color-danger",
];

export const THEME_PRESETS = [
  {
    id: "midnight-slate",
    name: "Midnight Slate",
    description: "Default dark slate",
    isLight: false,
    colors: {
      bgMain: "#0f172a",
      bgSidebar: "#1e293b",
      bgCard: "#1e293b",
      bgHover: "#334155",
      border: "#334155",
      textPrimary: "#f8fafc",
      textSecondary: "#94a3b8",
      accent: "#3b82f6",
      accentHover: "#2563eb",
      success: "#22c55e",
      warning: "#f59e0b",
      danger: "#ef4444",
    },
  },
  {
    id: "emerald-ledger",
    name: "Fintech Emerald",
    description: "Fintech green dark",
    isLight: false,
    colors: {
      bgMain: "#041511",
      bgSidebar: "#0a241e",
      bgCard: "#0e2e26",
      bgHover: "#154035",
      border: "#1b483d",
      textPrimary: "#ecfdf5",
      textSecondary: "#8ab8a8",
      accent: "#10b981",
      accentHover: "#059669",
      success: "#34d399",
      warning: "#fbbf24",
      danger: "#f87171",
    },
  },
  {
    id: "deep-navy",
    name: "Deep Navy",
    description: "Rich indigo studio",
    isLight: false,
    colors: {
      bgMain: "#080d1f",
      bgSidebar: "#0f1733",
      bgCard: "#151f42",
      bgHover: "#1f2c5c",
      border: "#2a3970",
      textPrimary: "#eef2ff",
      textSecondary: "#9aa8d6",
      accent: "#6366f1",
      accentHover: "#4f46e5",
      success: "#22c55e",
      warning: "#f59e0b",
      danger: "#fb7185",
    },
  },
  {
    id: "clean-light",
    name: "Clean Light",
    description: "Crisp daylight mode",
    isLight: true,
    colors: {
      bgMain: "#f1f5f9",
      bgSidebar: "#ffffff",
      bgCard: "#ffffff",
      bgHover: "#e2e8f0",
      border: "#cbd5e1",
      textPrimary: "#0f172a",
      textSecondary: "#475569",
      accent: "#2563eb",
      accentHover: "#1d4ed8",
      success: "#16a34a",
      warning: "#d97706",
      danger: "#dc2626",
    },
  },
];

function normalizeHex(hex) {
  if (!hex || typeof hex !== "string") return null;
  const clean = hex.trim();
  return /^#[0-9a-fA-F]{6}$/.test(clean) ? clean.toLowerCase() : null;
}

export function computeHoverHex(hex, amount = 24) {
  const valid = normalizeHex(hex) || "#3b82f6";
  const clamp = (n) => Math.max(0, Math.min(255, n));
  const r = clamp(parseInt(valid.slice(1, 3), 16) - amount);
  const g = clamp(parseInt(valid.slice(3, 5), 16) - amount);
  const b = clamp(parseInt(valid.slice(5, 7), 16) - amount);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

export function readRootPalette() {
  const styles = getComputedStyle(document.documentElement);
  const get = (varName, fallback) => styles.getPropertyValue(varName).trim() || fallback;
  return {
    bgMain: get("--color-bg-main", "#0f172a"),
    bgSidebar: get("--color-bg-sidebar", "#1e293b"),
    bgCard: get("--color-bg-card", "#1e293b"),
    bgHover: get("--color-bg-hover", "#334155"),
    border: get("--color-border", "#334155"),
    textPrimary: get("--color-text-primary", "#f8fafc"),
    textSecondary: get("--color-text-secondary", "#94a3b8"),
    accent: get("--color-accent", "#3b82f6"),
    accentHover: get("--color-accent-hover", "#2563eb"),
    success: get("--color-success", "#22c55e"),
    warning: get("--color-warning", "#f59e0b"),
    danger: get("--color-danger", "#ef4444"),
  };
}

export function loadSavedTheme() {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return { presetId: DEFAULT_PRESET_ID, customAccent: null };
    const parsed = JSON.parse(raw);
    return {
      presetId: parsed.presetId || DEFAULT_PRESET_ID,
      customAccent: normalizeHex(parsed.customAccent),
    };
  } catch {
    return { presetId: DEFAULT_PRESET_ID, customAccent: null };
  }
}

export function saveTheme(presetId, customAccent) {
  try {
    if (presetId === DEFAULT_PRESET_ID && !normalizeHex(customAccent)) {
      localStorage.removeItem(THEME_STORAGE_KEY);
      return;
    }
    localStorage.setItem(
      THEME_STORAGE_KEY,
      JSON.stringify({
        presetId,
        customAccent: normalizeHex(customAccent),
      })
    );
  } catch {
    // Ignore storage errors
  }
}

export function clearThemeOverrides() {
  const root = document.documentElement;
  CSS_VAR_KEYS.forEach((k) => root.style.removeProperty(k));
  root.removeAttribute("data-theme");
  root.style.removeProperty("color-scheme");
}

export function applyTheme({ presetId = DEFAULT_PRESET_ID, customAccent = null } = {}) {
  const root = document.documentElement;
  const normalizedCustom = normalizeHex(customAccent);

  if (presetId === DEFAULT_PRESET_ID && !normalizedCustom) {
    clearThemeOverrides();
    return;
  }

  const preset = THEME_PRESETS.find((p) => p.id === presetId);
  if (preset) {
    const c = preset.colors;
    root.style.setProperty("--color-bg-main", c.bgMain);
    root.style.setProperty("--color-bg-sidebar", c.bgSidebar);
    root.style.setProperty("--color-bg-card", c.bgCard);
    root.style.setProperty("--color-bg-hover", c.bgHover);
    root.style.setProperty("--color-border", c.border);
    root.style.setProperty("--color-text-primary", c.textPrimary);
    root.style.setProperty("--color-text-secondary", c.textSecondary);
    root.style.setProperty("--color-accent", normalizedCustom || c.accent);
    root.style.setProperty(
      "--color-accent-hover",
      normalizedCustom ? computeHoverHex(normalizedCustom) : c.accentHover
    );
    root.style.setProperty("--color-success", c.success);
    root.style.setProperty("--color-warning", c.warning);
    root.style.setProperty("--color-danger", c.danger);
    root.dataset.theme = preset.id;
    root.style.colorScheme = preset.isLight ? "light" : "dark";
  } else if (normalizedCustom) {
    root.style.setProperty("--color-accent", normalizedCustom);
    root.style.setProperty("--color-accent-hover", computeHoverHex(normalizedCustom));
    root.dataset.theme = "custom-accent";
  }
}

export function initTheme() {
  const saved = loadSavedTheme();
  applyTheme(saved);
}

export function toggleTheme(savedTheme) {
  const preset = THEME_PRESETS.find((item) => item.id === savedTheme?.presetId);
  const isLight = preset?.isLight === true;
  const nextPresetId = isLight ? "midnight-slate" : "clean-light";

  applyTheme({
    presetId: nextPresetId,
    customAccent: null,
  });
  saveTheme(nextPresetId, null);

  return {
    presetId: nextPresetId,
    customAccent: null,
  };
}

export function readChartPalette() {
  const palette = readRootPalette();
  const preset = THEME_PRESETS.find((item) => item.id === document.documentElement.dataset.theme);

  return {
    ...palette,
    isLight: preset?.isLight === true,
  };
}
