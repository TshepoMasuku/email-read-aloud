/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        app: {
          dark: '#0a0a0c',
          card: '#131316',
          border: 'rgba(255, 255, 255, 0.08)',
          hover: 'rgba(255, 255, 255, 0.04)',
          accent: '#6366f1',
          primary: '#f8fafc',
          secondary: '#94a3b8'
        }
      }
    },
  },
  plugins: [],
}
