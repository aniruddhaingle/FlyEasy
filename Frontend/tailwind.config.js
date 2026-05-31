/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        fe: {
          primary: '#f59e0b',
          dark: '#0c1222',
        }
      }
    },
  },
  plugins: [],
}
