/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Core backgrounds — near-black with a green undertone
        background: '#050B08',
        'background-secondary': '#081410',
        card: '#0A1713',
        'card-hover': '#11241C',
        input: '#0B1915',

        // Borders — brighter, visibly green-cyan so card edges read clearly
        border: '#1F5A44',
        'border-light': '#2FA179',

        // Text
        'text-primary': '#FFFFFF',
        'text-secondary': '#94A3B8',
        'text-muted': '#64748B',
        'text-faint': '#475569',

        // Accent & Interactive — cyan, matches the "focused" neon look
        accent: '#22D3EE',
        'accent-hover': '#5EEBFF',
        'accent-light': '#67E8F9',
        'accent-subtle': 'rgba(34, 211, 238, 0.12)',
        'accent-ring': 'rgba(34, 211, 238, 0.4)',

        // Semantic
        success: '#10E38A',
        'success-light': '#34D399',
        'success-subtle': 'rgba(16, 227, 138, 0.12)',
        warning: '#F59E0B',
        'warning-light': '#FBBF24',
        'warning-subtle': 'rgba(245, 158, 11, 0.12)',
        danger: '#EF4444',
        'danger-light': '#F87171',
        'danger-subtle': 'rgba(239, 68, 68, 0.12)',
        info: '#3B82F6',
        'info-light': '#60A5FA',
        'info-subtle': 'rgba(59, 130, 246, 0.12)',

        // Legacy aliases (keep for backward compat)
        primary: '#22D3EE',
        secondary: '#10E38A',
        destructive: '#EF4444',
        muted: '#64748B',
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
        '3xl': '20px',
      },
      boxShadow: {
        'card': '0 1px 3px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(16, 227, 138, 0.05)',
        'card-hover': '0 4px 16px rgba(0, 0, 0, 0.5), 0 0 20px rgba(34, 211, 238, 0.14)',
        'card-active': '0 0 0 1px rgba(34, 211, 238, 0.5), 0 4px 16px rgba(34, 211, 238, 0.2)',
        'dropdown': '0 10px 38px rgba(0, 0, 0, 0.6), 0 0 16px rgba(16, 227, 138, 0.08)',
        'modal': '0 25px 50px rgba(0, 0, 0, 0.7), 0 0 24px rgba(16, 227, 138, 0.08)',
        'sidebar': '1px 0 0 rgba(31, 90, 68, 0.5)',
        'input-focus': '0 0 0 2px rgba(34, 211, 238, 0.4)',
        'glow-accent': '0 0 20px rgba(34, 211, 238, 0.3)',
        'glow-success': '0 0 20px rgba(16, 227, 138, 0.3)',
        'glow-danger': '0 0 20px rgba(239, 68, 68, 0.25)',
        'neon': '0 0 16px rgba(34, 211, 238, 0.45), 0 0 32px rgba(16, 227, 138, 0.2)',
        'inset-card': 'inset 0 1px 0 rgba(255, 255, 255, 0.04)',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
      },
      animation: {
        'slide-in-right': 'slideInRight 0.3s cubic-bezier(0.21, 1.02, 0.73, 1) forwards',
        'slide-out-right': 'slideOutRight 0.25s cubic-bezier(0.06, 0.71, 0.55, 1) forwards',
        'fade-in': 'fadeIn 0.2s ease-out forwards',
        'fade-out': 'fadeOut 0.2s ease-in forwards',
        'scale-in': 'scaleIn 0.2s cubic-bezier(0.21, 1.02, 0.73, 1) forwards',
        'skeleton-pulse': 'skeleton 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'toast-enter': 'toastEnter 0.4s cubic-bezier(0.21, 1.02, 0.73, 1) forwards',
        'toast-exit': 'toastExit 0.3s cubic-bezier(0.06, 0.71, 0.55, 1) forwards',
        'overlay-in': 'overlayIn 0.2s ease-out forwards',
        'overlay-out': 'overlayOut 0.15s ease-in forwards',
      },
      keyframes: {
        slideInRight: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideOutRight: {
          '0%': { transform: 'translateX(0)', opacity: '1' },
          '100%': { transform: 'translateX(100%)', opacity: '0' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeOut: {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        skeleton: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
        toastEnter: {
          '0%': { transform: 'translateX(120%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        toastExit: {
          '0%': { transform: 'translateX(0)', opacity: '1' },
          '100%': { transform: 'translateX(120%)', opacity: '0' },
        },
        overlayIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        overlayOut: {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
      },
      transitionTimingFunction: {
        'bouncy': 'cubic-bezier(0.21, 1.02, 0.73, 1)',
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
  plugins: [],
}