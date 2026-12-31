/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      // The page column. Grows with the screen, so wide monitors aren't mostly margin.
      maxWidth: { page: "var(--page)" },
      colors: {
        paper: "#F6F5F2",
        surface: "#FFFFFF",
        ink: "#111111",
        muted: "#5E5E66",
        line: "#E4E1DB",
        accent: "#E1262D",
        accent2: "#B91C1C",
        "accent-soft": "#FBE4E2",
      },
      fontFamily: {
        sans: ["Inter", '"Inter stand-in"', "system-ui", "sans-serif"],
        serif: ['"Instrument Serif"', '"Serif stand-in"', "Georgia", "serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      keyframes: {
        rise: {
          "0%": { transform: "translateY(12px)" },
          "100%": { transform: "translateY(0)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fadeUp 0.8s ease-out both",
        rise: "rise 0.8s ease-out both",
      },
    },
  },
  plugins: [],
};
