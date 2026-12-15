// FinRecon AI Theme Engine & Presets

export const THEME_STORAGE_KEY = "finrecon_theme_v1";
export const DEFAULT_PRESET_ID = "midnight-slate";

export const THEME_PRESETS = [
  {
    id: "midnight-slate",
    name: "Midnight Slate",
    description: "Default dark slate",
    isLight: false,
    colors: {
      bgPrimary: "#0f172a",
      bgSurface: "#1e293b",
      bgCard: "#334155",
      textPrimary: "#f8fafc",
      textSecondary: "#94a3b8",
      accentPrimary: "#3b82f6",
      accentHover: "#2563eb",
      borderColor: "#334155",
    },
  },
  {
    id: "emerald-ledger",
    name: "Emerald Ledger",
    description: "Fintech green dark",
    isLight: false,
    colors: {
      bgPrimary: "#041511",
      bgSurface: "#0a241e",
      bgCard: "#13382f",
      textPrimary: "#ecfdf5",
      textSecondary: "#8ab8a8",
      accentPrimary: "#10b981",
      accentHover: "#059669",
      borderColor: "#1b483d",
    },
  },
  {
    id: "royal-indigo",
    name: "Royal Indigo",
    description: "Deep indigo studio",
    isLight: false,
    colors: {
      bgPrimary: "#0b0c22",
      bgSurface: "#141638",
      bgCard: "#222554",
      textPrimary: "#eef2ff",
      textSecondary: "#a5b4fc",
      accentPrimary: "#6366f1",
      accentHover: "#4f46e5",
      borderColor: "#2d316b",
    },
  },
  {
    id: "clean-daylight",
    name: "Clean Daylight",
    description: "Crisp light mode",
    isLight: true,
    colors: {
      bgPrimary: "#f1f5f9",
      bgSurface: "#ffffff",
      bgCard: "#e2e8f0",
      textPrimary: "#0f172a",
      textSecondary: "#475569",
      accentPrimary: "#2563eb",
      accentHover: "#1d4ed8",
      borderColor: "#cbd5e1",
    },
  },
];

function normalizeHex(hex) {
  if (!hex || typeof hex !== "string") return null;
  const clean = hex.trim();
  return /^#[0-9a-fA-F]{6}$/.test(clean) ? clean.toLowerCase() : null;
}

export function hexToRgbTriplet(hex) {
  const valid = normalizeHex(hex) || "#3b82f6";
  const r = parseInt(valid.slice(1, 3), 16);
  const g = parseInt(valid.slice(3, 5), 16);
  const b = parseInt(valid.slice(5, 7), 16);
  return `${r} ${g} ${b}`;
}

export function computeHoverHex(hex, amount = 24) {
  const valid = normalizeHex(hex) || "#3b82f6";
  const clamp = (n) => Math.max(0, Math.min(255, n));
  const r = clamp(parseInt(valid.slice(1, 3), 16) - amount);
  const g = clamp(parseInt(valid.slice(3, 5), 16) - amount);
  const b = clamp(parseInt(valid.slice(5, 7), 16) - amount);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

export function getPresetById(presetId) {
  return THEME_PRESETS.find((p) => p.id === presetId) || THEME_PRESETS[0];
}

export function loadSavedTheme() {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return { presetId: DEFAULT_PRESET_ID, customAccent: null };
    const parsed = JSON.parse(raw);
    const preset = getPresetById(parsed.presetId);
    const customAccent = normalizeHex(parsed.customAccent);
    return { presetId: preset.id, customAccent };
  } catch {
    return { presetId: DEFAULT_PRESET_ID, customAccent: null };
  }
}

export function saveTheme(presetId, customAccent) {
  try {
    localStorage.setItem(
      THEME_STORAGE_KEY,
      JSON.stringify({
        presetId: getPresetById(presetId).id,
        customAccent: normalizeHex(customAccent),
      })
    );
  } catch {
    // Ignore storage failures in restricted browser modes
  }
}

export function applyTheme({ presetId = DEFAULT_PRESET_ID, customAccent = null } = {}) {
  const preset = getPresetById(presetId);
  const accentPrimary = normalizeHex(customAccent) || preset.colors.accentPrimary;
  const accentHover = normalizeHex(customAccent)
    ? computeHoverHex(accentPrimary)
    : preset.colors.accentHover;

  const resolved = {
    ...preset.colors,
    accentPrimary,
    accentHover,
  };

  const root = document.documentElement;
  root.style.setProperty("--bg-primary", resolved.bgPrimary);
  root.style.setProperty("--bg-surface", resolved.bgSurface);
  root.style.setProperty("--bg-card", resolved.bgCard);
  root.style.setProperty("--text-primary", resolved.textPrimary);
  root.style.setProperty("--text-secondary", resolved.textSecondary);
  root.style.setProperty("--accent-primary", resolved.accentPrimary);
  root.style.setProperty("--accent-hover", resolved.accentHover);
  root.style.setProperty("--border-color", resolved.borderColor);

  // RGB channels for Tailwind opacity modifiers (e.g. bg-brand-blue/10)
  root.style.setProperty("--bg-primary-rgb", hexToRgbTriplet(resolved.bgPrimary));
  root.style.setProperty("--bg-surface-rgb", hexToRgbTriplet(resolved.bgSurface));
  root.style.setProperty("--bg-card-rgb", hexToRgbTriplet(resolved.bgCard));
  root.style.setProperty("--text-primary-rgb", hexToRgbTriplet(resolved.textPrimary));
  root.style.setProperty("--text-secondary-rgb", hexToRgbTriplet(resolved.textSecondary));
  root.style.setProperty("--accent-primary-rgb", hexToRgbTriplet(resolved.accentPrimary));
  root.style.setProperty("--accent-hover-rgb", hexToRgbTriplet(resolved.accentHover));
  root.style.setProperty("--border-color-rgb", hexToRgbTriplet(resolved.borderColor));

  root.dataset.theme = preset.id;
  root.style.colorScheme = preset.isLight ? "light" : "dark";

  return { presetId: preset.id, customAccent: normalizeHex(customAccent), resolved };
}

export function initTheme() {
  const saved = loadSavedTheme();
  return applyTheme(saved);
}
