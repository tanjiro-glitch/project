/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#2d6a4f',
          600: '#1b4332',
          700: '#143628',
          800: '#0f291e',
          900: '#081c15',
        },
        leaf: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#52b788',
          500: '#40916c',
          600: '#2d6a4f',
          700: '#1e4b37',
          800: '#133526',
          900: '#0a1d15',
        },
        cream: {
          50: '#fffdfa',
          100: '#fefbf3',
          200: '#faf6eb',
          300: '#f4ede0',
          400: '#eae0cf',
          500: '#ded0ba',
          600: '#c8b69b',
          700: '#a89477',
          800: '#7f6f56',
          900: '#564a38',
        },
        mandi: {
          red: '#dc2626',
          amber: '#f59e0b',
          green: '#10b981',
          blue: '#2563eb'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(27, 67, 50, 0.08)',
        'card': '0 10px 30px -5px rgba(27, 67, 50, 0.06)',
        'glow': '0 0 25px rgba(82, 183, 136, 0.25)',
      }
    },
  },
  plugins: [],
}
