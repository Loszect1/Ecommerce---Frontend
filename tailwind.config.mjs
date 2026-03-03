/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        base: {
          DEFAULT: "#F7F7F5"
        },
        surface: {
          DEFAULT: "#FFFFFF",
          muted: "#F1F5F9"
        },
        text: {
          primary: "#111827",
          muted: "#4B5563"
        },
        brand: {
          DEFAULT: "#14B8A6",
          dark: "#0D9488"
        },
        semantic: {
          success: "#16A34A",
          warning: "#F59E0B",
          danger: "#DC2626"
        }
      },
      borderRadius: {
        xl: "0.75rem"
      },
      boxShadow: {
        card: "0 10px 25px rgba(15, 23, 42, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;

