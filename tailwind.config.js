/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        nordic: {
          bg: '#070b12',
          surface: '#0f1724',
          card: '#152033',
          border: '#22314d',
          gold: '#e0b354',
          'gold-light': '#f8d784',
          'gold-dark': '#9e7426',
          ice: '#67c4ff',
          'ice-light': '#a5dcff',
          emerald: '#34d399',
          blood: '#f87171',
          text: '#f3f5f9',
          muted: '#94a3b8',
        }
      },
      fontFamily: {
        runic: ['Cinzel', 'Trajan Pro', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'nordic-panel': '0 10px 30px -10px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        'nordic-gold': '0 0 24px -4px rgba(224, 179, 84, 0.32), inset 0 1px 0 rgba(248, 215, 132, 0.25)',
        'nordic-ice': '0 0 24px -4px rgba(103, 196, 255, 0.25), inset 0 1px 0 rgba(165, 220, 255, 0.18)',
      }
    },
  },
  plugins: [],
}
