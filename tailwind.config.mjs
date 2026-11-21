/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFCFB',
          100: '#FAF8F5',
          200: '#F5EFEB',
          300: '#EDE4DC',
          400: '#E2D4C8',
        },
        blush: {
          50: '#FDF7F5',
          100: '#FBF0EC',
          200: '#F6DFD7',
          300: '#EFC9BD',
          400: '#E4AFA1',
          500: '#D58E7D',
        },
        rose: {
          400: '#D0887D',
          500: '#BD7165',
          600: '#A65A4F',
          700: '#8C453B',
        },
        taupe: {
          100: '#F0ECE8',
          200: '#DFD7D0',
          300: '#C5B9B0',
          400: '#9E9086',
          500: '#7B6E64',
          600: '#61554D',
          700: '#473E38',
        },
        ink: {
          800: '#3D332D',
          900: '#2A221E',
          950: '#1F1815',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(74, 55, 45, 0.05)',
        'soft-lg': '0 10px 30px -4px rgba(74, 55, 45, 0.08)',
        'soft-xl': '0 20px 40px -6px rgba(74, 55, 45, 0.1)',
        'delicate': '0 1px 3px rgba(74, 55, 45, 0.04), 0 4px 12px rgba(74, 55, 45, 0.03)',
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      }
    },
  },
  plugins: [],
};
