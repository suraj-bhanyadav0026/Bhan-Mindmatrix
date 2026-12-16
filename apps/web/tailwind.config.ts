import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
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
        synapse: {
          cyan: '#00bcd4',
          'cyan-glow': '#22d3ee',
          violet: '#8b5cf6',
          'violet-glow': '#a78bfa',
          amber: '#f59e0b',
          emerald: '#10b981',
          rose: '#f43f5e'
        },
        world: {
          math: '#00bcd4',
          science: '#10b981',
          code: '#8b5cf6',
          bio: '#84cc16',
          discovery: '#f59e0b',
          creative: '#ec4899'
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      boxShadow: {
        'card-glass': '0 4px 20px -2px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05)',
        'cyan-glow': '0 0 25px -5px rgba(0, 188, 212, 0.45)',
        'violet-glow': '0 0 25px -5px rgba(139, 92, 246, 0.45)'
      }
    }
  },
  plugins: []
};

export default config;
