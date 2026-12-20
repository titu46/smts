/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        police: {
          50: '#f0f5fa',
          100: '#dce7f3',
          200: '#bcd1e8',
          300: '#8eb3d9',
          400: '#5a8fc5',
          500: '#3872b0',
          600: '#285892',
          700: '#214677',
          800: '#1e3c63',
          900: '#0e1e36',
          950: '#081222',
        },
        accent: {
          teal: '#0d9488',
          cyan: '#06b6d4',
          sky: '#0284c7'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        urdu: ['Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', 'Arial', 'sans-serif']
      }
    },
  },
  plugins: [],
}
