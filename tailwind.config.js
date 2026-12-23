/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#14213D',
        secondary: '#3157D5',
        accent: '#8B5CF6',
        surface: '#F5F7FC',
        success: '#16A34A',
        warning: '#F59E0B',
        danger: '#DC2626',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(20, 33, 61, 0.06), 0 2px 8px -2px rgba(20, 33, 61, 0.04)',
        glass: '0 8px 32px 0 rgba(20, 33, 61, 0.12)',
      },
    },
  },
  plugins: [],
};
