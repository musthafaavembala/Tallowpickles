/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        tagline: ['"Barlow Condensed"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        cream: '#FAF9F5',
        'cream-dark': '#EFECE6',
        paper: '#FAF9F5',
        ink: '#1C1B18',
        muted: '#636159',
        hairline: '#E4E4DE',
        forest: '#174332',
        'forest-light': '#24523E',
        'forest-deep': '#113326',
        gold: '#A67C24',
        'gold-light': '#C89B3C',
        charcoal: '#1C1B18',
      },
    },
  },
  plugins: [],
};
