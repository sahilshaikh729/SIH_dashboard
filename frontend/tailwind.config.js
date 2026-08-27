/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gcs: {
          bg: '#0b0f19',
          card: '#131b2e',
          cardHover: '#1c2842',
          border: '#233252',
          text: '#e2e8f0',
          muted: '#94a3b8',
          accent: '#0284c7',
          accentHover: '#0369a1',
          critical: '#ef4444',
          high: '#f97316',
          medium: '#eab308',
          normal: '#10b981',
          cyan: '#06b6d4'
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Consolas', 'monospace']
      }
    },
  },
  plugins: [],
}
