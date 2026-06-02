/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Deep soothing Apple-like slate/neutral palette
        brand: {
          bg: {
            light: '#f8fafc', // slate-50
            dark: '#0b1329', // deep cosmic midnight
          },
          panel: {
            light: 'rgba(255, 255, 255, 0.7)',
            dark: 'rgba(15, 23, 42, 0.65)',
          },
          primary: '#06b6d4', // elegant cyan
          accent: '#fbbf24', // amber yellow solar glow
          emerald: '#10b981', // green electricity
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        }
      },
      boxShadow: {
        'glass-light': '0 8px 32px 0 rgba(148, 163, 184, 0.08)',
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glow-primary': '0 0 20px rgba(6, 182, 212, 0.15)',
        'glow-accent': '0 0 25px rgba(251, 191, 36, 0.2)',
      }
    },
  },
  plugins: [],
}
