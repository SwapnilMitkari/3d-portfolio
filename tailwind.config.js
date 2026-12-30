/** @type {import('tailwindcss').Config} */
// "Stall" palette: ledger paper, soundbox red, counter maroon, stall-wall green, lamp amber.
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#EEF1E6",
        surface: "#FBFBF6",
        ink: "#21120D",
        muted: "#5B5249",
        line: "#CFD6C4",
        accent: "#C8201A",
        accent2: "#A01711",
        "accent-soft": "#F5DDD6",
        maroon: "#2A0E0A",
        stall: "#123F38",
        lamp: "#FFB45E",
        paid: "#0C6B45",
      },
      borderRadius: { xl: "6px", "2xl": "8px", "3xl": "12px" },
      fontWeight: { medium: "600" },
      fontFamily: {
        sans: ["Mukta", "Nirmala UI", "system-ui", "sans-serif"],
        serif: ['"Rozha One"', "Georgia", "serif"],
        mono: ['"Plex Mono"', "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
