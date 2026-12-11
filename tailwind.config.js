/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        cream: '#FAF6F0',
        'cream-dark': '#F1E9DC',
        forest: '#174332',
        'forest-light': '#285A3F',
        'forest-deep': '#0B2B1E',
        'forest-medium': '#1D4B35',
        gold: '#C89B3C',
        'gold-light': '#DFBA66',
        'gold-dark': '#A67C24',
        charcoal: '#17251D',
      },
    },
  },
  plugins: [],
};
