/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './apps/web/src/**/*.{js,ts,jsx,tsx,mdx}',
    './design-system/**/*.{js,ts,jsx,tsx,html}'
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        void: '#080c16',
        surface: {
          base: '#0f172a',
          raised: '#1e293b',
          overlay: 'rgba(15, 23, 42, 0.85)'
        },
        border: {
          subtle: '#334155',
          active: '#475569'
        },
        synapse: {
          cyan: '#06b6d4',
          'cyan-glow': '#22d3ee',
          violet: '#8b5cf6',
          'violet-glow': '#a78bfa',
          amber: '#f59e0b',
          'amber-glow': '#fbbf24',
          emerald: '#10b981',
          'emerald-glow': '#34d399',
          rose: '#f43f5e',
          'rose-glow': '#fb7185'
        },
        world: {
          math: '#06b6d4',
          science: '#10b981',
          code: '#8b5cf6',
          bio: '#84cc16',
          discovery: '#f59e0b',
          creative: '#ec4899'
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      },
      boxShadow: {
        'card-glass': '0 4px 20px -2px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05)',
        'cyan-glow': '0 0 25px -5px rgba(6, 182, 212, 0.45)',
        'violet-glow': '0 0 25px -5px rgba(139, 92, 246, 0.45)',
        'emerald-glow': '0 0 25px -5px rgba(16, 185, 129, 0.45)'
      },
      backdropBlur: {
        glass: '16px'
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 4s ease-in-out infinite'
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' }
        }
      }
    }
  },
  plugins: []
};
