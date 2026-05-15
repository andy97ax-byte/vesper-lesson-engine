/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        // Lektionstema (Pergament — inverterat ljust)
        pergament: '#F2EBDD',
        'pergament-warm': '#FAF5EA',
        kol: '#1C1A17',
        'mossa-deep': '#14201A',
        'mossa-light': '#3F6655',
        saffran: '#E5A951',
        'state-error': '#E07A6B',
      },
      transitionTimingFunction: {
        lesson: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      transitionDuration: {
        180: '180ms',
      },
      spacing: {
        // 4px-grid (Tailwind default redan är 4px, men explicit för tydlighet)
      },
    },
  },
  plugins: [],
};
