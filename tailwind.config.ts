import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/**/*.{ts,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        wichtel: {
          50: "#fdf8f2",
          100: "#f9ebd6",
          200: "#f2d3a3",
          300: "#e6b06a",
          400: "#d48d3c",
          500: "#b96f26",
          600: "#97561f",
          700: "#744220",
          800: "#4e2d18",
          900: "#2f1c0f",
        },
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
} satisfies Config;
