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
        brown: '#3B2314',
        'brown-light': '#5A3823',
        gold: '#C89B3C',
        'gold-light': '#DFBA66',
        'gold-dark': '#A67C24',
        charcoal: '#1E1C1A',
      },
    },
  },
  plugins: [],
};
