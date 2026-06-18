import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: '#F5F0E8',
        ink: '#1A1612',
        'ink-muted': '#4A4440',
        'ink-faint': '#8C8480',
        rust: '#B85C38',
        'rust-light': '#E8B49A',
        'rust-pale': '#F5E8E0',
        forest: '#2D4A3E',
        'forest-light': '#8BAF9E',
        gold: '#C4943A',
        'gold-pale': '#F5EDD8',
        paper: '#FDFAF5',
        border: '#D4C9BC',
        'border-dark': '#A09488',
      },
      fontFamily: {
        display: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
}

export default config
