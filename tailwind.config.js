/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#2e3340",
        muted: "#6b6b78",
        line: "#ebe7f0",
        accent: "#2563eb",
        accent2: "#0ea5a4",
      },
      fontFamily: {
        sans: ["Archivo", "system-ui", "sans-serif"],
        mono: ["\"Space Mono\"", "monospace"],
        display: ["Anton", "Impact", "sans-serif"],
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
