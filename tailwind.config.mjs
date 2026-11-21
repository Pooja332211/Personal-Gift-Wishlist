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
          50: '#FDFCF9',
          100: '#FAF8F4',
          200: '#F4EFEB',
          300: '#EAE2D8',
          400: '#D8CDC0',
          500: '#B8A999',
        },
        mint: {
          50: '#F2F8F5',
          100: '#E4F2EC',
          200: '#CBE6D9',
          300: '#A4D2BD',
          500: '#489B77',
          600: '#347D5E',
          700: '#235C44',
        },
        lavender: {
          50: '#F7F5FC',
          100: '#EFEAF8',
          200: '#E0D7F2',
          300: '#C5B6E6',
          500: '#7E66B8',
          600: '#644D9C',
          700: '#4B377A',
        },
        peach: {
          50: '#FEF7F2',
          100: '#FDEEE4',
          200: '#FADCCE',
          300: '#F5C2AC',
          500: '#DC7E5A',
          600: '#BF5E39',
          700: '#964223',
        },
        butter: {
          50: '#FEFDF5',
          100: '#FCF9DC',
          200: '#FAF3BD',
          300: '#F4E58C',
          500: '#CCA025',
          600: '#A87F15',
          700: '#7D5C0A',
        },
        sky: {
          50: '#F3F8FC',
          100: '#E4F1FA',
          200: '#CEE3F4',
          300: '#A9CEEB',
          500: '#4D94CA',
          600: '#3476A8',
          700: '#22557E',
        },
        coral: {
          50: '#FEF5F3',
          100: '#FDEAE6',
          200: '#FBD4CC',
          300: '#F6B2A4',
          500: '#DE6451',
          600: '#C24835',
          700: '#9B3222',
        },
        taupe: {
          100: '#F2EDE8',
          200: '#E2D9D2',
          300: '#C7B9AE',
          400: '#9E8D81',
          500: '#75655A',
          600: '#5A4C42',
          700: '#42372F',
        },
        ink: {
          800: '#362B25',
          900: '#251D18',
          950: '#17110E',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(54, 43, 37, 0.06)',
        'soft-lg': '0 10px 30px -4px rgba(54, 43, 37, 0.08)',
        'soft-xl': '0 20px 40px -6px rgba(54, 43, 37, 0.11)',
        'delicate': '0 1px 3px rgba(54, 43, 37, 0.04), 0 4px 12px rgba(54, 43, 37, 0.03)',
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      }
    },
  },
  plugins: [],
};
