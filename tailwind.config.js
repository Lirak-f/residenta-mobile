/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#4a90e2",
          dark: "#357abd",
        },
        background: {
          DEFAULT: "#1a1a2e",
          secondary: "#16213e",
        },
        text: {
          primary: "#ffffff",
          secondary: "#a0a0a0",
        },
        border: "#2d2d44",
        error: "#f44336",
        success: "#4caf50",
      },
    },
  },
  plugins: [],
};
