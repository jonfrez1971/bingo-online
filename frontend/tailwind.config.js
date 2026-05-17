/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        casino: {
          base: '#4834d4',
          dark: '#1e1b4b',
          light: '#6c63ff',
          gold: '#fbbf24'
        }
      }
    },
  },
  plugins: [],
}