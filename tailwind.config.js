/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Nunito Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Nunito Variable"', 'system-ui', 'sans-serif'],
      },
      colors: {
        hub: {
          ink: '#0B1220',
          panel: 'rgba(11, 18, 32, 0.78)',
          gold: '#F59E0B',
          emerald: '#10B981',
          sky: '#0EA5E9',
          violet: '#8B5CF6',
          coral: '#F43F5E',
        },
      },
      boxShadow: {
        float: '0 20px 50px -12px rgba(7, 13, 25, 0.55)',
        glowGold: '0 0 24px rgba(245, 158, 11, 0.35)',
        glowEmerald: '0 0 20px rgba(16, 185, 129, 0.35)',
      },
      keyframes: {
        floatUp: {
          '0%': { transform: 'translate(-50%, 0) scale(0.85)', opacity: '0' },
          '20%': { transform: 'translate(-50%, -18px) scale(1.08)', opacity: '1' },
          '100%': { transform: 'translate(-50%, -68px) scale(0.95)', opacity: '0' },
        },
        slideUp: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        popIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.68' },
        },
      },
      animation: {
        'float-up': 'floatUp 0.95s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-up': 'slideUp 0.32s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'pop-in': 'popIn 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
