/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FAF7F2',
        oat: { DEFAULT: '#F1EBE1', deep: '#E8DFD1' },
        line: '#DDD3C5',
        terracotta: { DEFAULT: '#B5482E', soft: '#F3DED6', dark: '#933824' },
        sage: { DEFAULT: '#4F6D56', soft: '#DFE7DF' },
        ink: { DEFAULT: '#1E1B18', soft: '#5E554C', faint: '#8C8277' },
        danger: '#C0392B',
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: { card: '14px' },
      boxShadow: {
        soft: '0 1px 0 rgba(30,27,24,0.04), 0 8px 24px -16px rgba(30,27,24,0.25)',
        lift: '0 -12px 32px -20px rgba(30,27,24,0.35)',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(6px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        slideUp: { '0%': { transform: 'translateY(100%)' }, '100%': { transform: 'translateY(0)' } },
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        pop: { '0%': { transform: 'scale(0.6)' }, '60%': { transform: 'scale(1.15)' }, '100%': { transform: 'scale(1)' } },
      },
      animation: {
        fadeUp: 'fadeUp 280ms ease-out both',
        slideUp: 'slideUp 320ms cubic-bezier(.2,.8,.2,1) both',
        fadeIn: 'fadeIn 200ms ease-out both',
        pop: 'pop 260ms ease-out both',
      },
    },
  },
  plugins: [],
};
