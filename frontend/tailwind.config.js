/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Baloo 2"', 'cursive'],
        sans: ['"Inter"', 'system-ui', 'sans-serif']
      },
      colors: {
        brand: {
          plum: '#5a0e24',
          berry: '#76153c',
          magenta: '#bf124d',
          aqua: '#67b2d8'
        }
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #5a0e24 0%, #bf124d 50%, #67b2d8 100%)'
      },
      boxShadow: {
        sticker: '0 20px 35px rgba(90, 14, 36, 0.25)'
      }
    }
  },
  plugins: []
};

