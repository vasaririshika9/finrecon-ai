// FinRecon AI
import React, { useEffect, useRef, useState } from 'react';
import { Palette, RotateCcw, Check, X } from 'lucide-react';
import {
  THEME_PRESETS,
  DEFAULT_PRESET_ID,
  loadSavedTheme,
  applyTheme,
  saveTheme,
  getPresetById,
} from '../utils/theme';

export default function ThemeCustomizer() {
  const [open, setOpen] = useState(false);
  const [presetId, setPresetId] = useState(() => loadSavedTheme().presetId);
  const [customAccent, setCustomAccent] = useState(() => loadSavedTheme().customAccent);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const activePreset = getPresetById(presetId);
  const effectiveAccent = customAccent || activePreset.colors.accentPrimary;

  const handleSelectPreset = (nextPresetId) => {
    setPresetId(nextPresetId);
    setCustomAccent(null);
    applyTheme({ presetId: nextPresetId, customAccent: null });
    saveTheme(nextPresetId, null);
  };

  const handleCustomColorChange = (e) => {
    const hex = e.target.value;
    setCustomAccent(hex);
    applyTheme({ presetId, customAccent: hex });
    saveTheme(presetId, hex);
  };

  const handleReset = () => {
    setPresetId(DEFAULT_PRESET_ID);
    setCustomAccent(null);
    applyTheme({ presetId: DEFAULT_PRESET_ID, customAccent: null });
    saveTheme(DEFAULT_PRESET_ID, null);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Customize theme and colors"
        title="Customize Theme & Accent Color"
        className={`flex items-center gap-2 px-3 py-2 rounded-full border transition-colors text-sm font-medium ${
          open
            ? 'bg-brand-blue/15 text-brand-blue border-brand-blue/40'
            : 'bg-dark-900 text-ink-muted hover:text-ink border-dark-700 hover:border-brand-blue/40'
        }`}
      >
        <Palette size={16} className="text-brand-blue" />
        <span className="hidden sm:inline">Theme</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Theme Customizer"
          className="absolute right-0 mt-3 w-80 bg-dark-800 border border-dark-700 rounded-xl shadow-2xl p-4 z-50"
        >
          <div className="flex items-center justify-between pb-3 border-b border-dark-700">
            <div className="flex items-center gap-2">
              <Palette size={16} className="text-brand-blue" />
              <h3 className="text-sm font-semibold text-ink">Theme Customizer</h3>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close theme customizer"
              className="text-ink-muted hover:text-ink p-1 rounded-md transition-colors"
            >
              <X size={15} />
            </button>
          </div>

          {/* Curated Presets */}
          <div className="mt-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
              Curated Presets
            </p>
            <div className="grid grid-cols-2 gap-2">
              {THEME_PRESETS.map((preset) => {
                const isActive = preset.id === presetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`text-left p-2.5 rounded-lg border transition-all ${
                      isActive
                        ? 'border-brand-blue bg-brand-blue/10'
                        : 'border-dark-700 bg-dark-900/70 hover:border-brand-blue/40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-1">
                        <span
                          className="w-3 h-3 rounded-full border border-black/20"
                          style={{ backgroundColor: preset.colors.bgPrimary }}
                        />
                        <span
                          className="w-3 h-3 rounded-full border border-black/20"
                          style={{ backgroundColor: preset.colors.bgSurface }}
                        />
                        <span
                          className="w-3 h-3 rounded-full border border-black/20"
                          style={{ backgroundColor: preset.colors.accentPrimary }}
                        />
                      </div>
                      {isActive && <Check size={13} className="text-brand-blue" />}
                    </div>
                    <p className="text-xs font-semibold text-ink leading-tight">{preset.name}</p>
                    <p className="text-[11px] text-ink-muted mt-0.5">{preset.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Accent Picker */}
          <div className="mt-4 pt-3 border-t border-dark-700">
            <div className="flex items-center justify-between">
              <div>
                <label
                  htmlFor="custom-accent-color"
                  className="text-xs font-semibold uppercase tracking-wider text-ink-muted block"
                >
                  Custom Accent
                </label>
                <p className="text-[11px] text-ink-muted mt-0.5">
                  Updates primary buttons &amp; highlights
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-ink uppercase">
                  {effectiveAccent}
                </span>
                <input
                  id="custom-accent-color"
                  type="color"
                  value={effectiveAccent}
                  onChange={handleCustomColorChange}
                  className="w-8 h-8 rounded cursor-pointer bg-transparent border border-dark-700 p-0.5"
                />
              </div>
            </div>
          </div>

          {/* Reset Button */}
          <div className="mt-4 pt-3 border-t border-dark-700 flex justify-end">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink bg-dark-900 hover:bg-dark-700 px-3 py-1.5 rounded-lg border border-dark-700 transition-colors"
            >
              <RotateCcw size={13} /> Reset to Default
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
