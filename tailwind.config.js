/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'media',
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // ── Fondos ──────────────────────────────
        dark: {
          bg:       '#000000',       // fondo absoluto
          surface:  '#1C1C1E',       // tarjetas principales
          surface2: '#2C2C2E',       // tarjetas secundarias
          surface3: '#3A3A3C',       // inputs, chips
          border:   '#38383A',       // separadores sutiles
          overlay:  'rgba(0,0,0,0.6)',
        },

        // ── Texto ────────────────────────────────
        label: {
          primary:   '#FFFFFF',
          secondary: 'rgba(235,235,245,0.6)',
          tertiary:  'rgba(235,235,245,0.3)',
          quaternary:'rgba(235,235,245,0.18)',
        },

        // ── Acento iOS dark ──────────────────────
        accent: '#0A84FF',
        'accent-muted': 'rgba(10,132,255,0.2)',
        'accent-strong': 'rgba(10,132,255,0.35)',

        // ── Semánticos ───────────────────────────
        success:        '#30D158',
        'success-muted':'rgba(48,209,88,0.18)',
        warning:        '#FF9F0A',
        'warning-muted':'rgba(255,159,10,0.18)',
        danger:         '#FF453A',
        'danger-muted': 'rgba(255,69,58,0.18)',
      },

      borderRadius: {
        'xl2': '18px',
        'xl3': '22px',
        'xl4': '28px',
      },

      fontFamily: {
        sans: ['System'],
      },

      boxShadow: {
        'dark-sm':  '0 2px 8px rgba(0,0,0,0.5)',
        'dark-md':  '0 4px 16px rgba(0,0,0,0.6)',
        'dark-lg':  '0 8px 32px rgba(0,0,0,0.7)',
      },
    },
  },
  plugins: [],
};
