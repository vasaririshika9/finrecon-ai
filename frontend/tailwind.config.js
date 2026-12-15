// FinRecon AI
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          900: 'rgb(var(--bg-primary-rgb) / <alpha-value>)',
          800: 'rgb(var(--bg-surface-rgb) / <alpha-value>)',
          700: 'rgb(var(--bg-card-rgb) / <alpha-value>)',
          600: 'rgb(var(--border-color-rgb) / <alpha-value>)',
        },
        brand: {
          blue: 'rgb(var(--accent-primary-rgb) / <alpha-value>)',
          hover: 'rgb(var(--accent-hover-rgb) / <alpha-value>)',
          purple: '#8b5cf6',
        },
        ink: {
          DEFAULT: 'rgb(var(--text-primary-rgb) / <alpha-value>)',
          muted: 'rgb(var(--text-secondary-rgb) / <alpha-value>)',
        },
      }
    },
  },
  plugins: [],
}
