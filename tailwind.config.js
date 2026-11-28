/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#0b0b0b",
        surface: "#141414",
        ink: "#f5f5f5",
        muted: "#a3a3a3",
        line: "#2a2a2a",
        accent: "#ff2b3a",
        accent2: "#ff6b6b",
      },
      fontFamily: {
        sans: ["Archivo", "system-ui", "sans-serif"],
        mono: ["\"Space Mono\"", "monospace"],
        display: ["Anton", "Impact", "sans-serif"],
        script: ["\"Permanent Marker\"", "cursive"],
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fadeUp 0.8s ease-out both",
      },
    },
  },
  plugins: [],
};
