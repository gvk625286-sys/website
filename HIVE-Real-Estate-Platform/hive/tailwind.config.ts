import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F0F3F8',
          100: '#DCE3EE',
          200: '#B8C6DD',
          300: '#8BA2C4',
          400: '#5A78A4',
          500: '#355482',
          600: '#213B63',
          700: '#162947',
          800: '#0E1C33',
          900: '#091224',
          950: '#050A14',
        },
        gold: {
          50: '#FBF7EC',
          100: '#F5EAD0',
          200: '#EAD39D',
          300: '#DDB968',
          400: '#CFA140',
          500: '#B8892B',
          600: '#976B1E',
          700: '#76511A',
          800: '#5C3F19',
          900: '#493317',
        },
        beige: {
          50: '#FCFAF6',
          100: '#F7F2E8',
          200: '#EDE4D3',
          300: '#DFD1B8',
          400: '#CDB995',
          500: '#B89F73',
        },
        surface: {
          light: '#FFFFFF',
          soft: '#F5F6F8',
          dark: '#0A1324',
          darkCard: '#101D35',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
      },
      boxShadow: {
        luxury: '0 20px 50px -15px rgba(9, 18, 36, 0.16)',
        'luxury-dark': '0 20px 50px -15px rgba(0, 0, 0, 0.55)',
        gold: '0 10px 30px -10px rgba(207, 161, 64, 0.35)',
      },
      backgroundImage: {
        'navy-gradient': 'linear-gradient(135deg, #091224 0%, #162947 55%, #0E1C33 100%)',
        'gold-gradient': 'linear-gradient(135deg, #DDB968 0%, #B8892B 100%)',
      },
    },
  },
  plugins: [],
};

export default config;
