import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './lib/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#FFF5FB',
          100: '#F9E3F2',
          200: '#F0C9E6',
          300: '#E9AFDB',
          400: '#DD90CE',
          500: '#D573C1',
          600: '#B74DA2',
          700: '#95407F',
          800: '#71305F',
          900: '#4F1F40'
        },
        accent: '#F7D5E5',
        surface: '#FFFFFF',
        background: '#FBF5F8',
      },
      boxShadow: {
        soft: '0 10px 30px rgba(83, 36, 98, 0.08)',
      },
      borderRadius: {
        xl: '1rem',
      },
    },
  },
  plugins: [],
};

export default config;
