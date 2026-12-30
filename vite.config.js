import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Puts the main stylesheet inside index.html. It is about 13 KB compressed, and on a phone fetching it
// separately costs a whole extra round trip before anything can be drawn.
const inlineCss = () => ({
  name: "inline-css",
  apply: "build",
  enforce: "post",
  transformIndexHtml: {
    enforce: "post",
    transform: (html, { bundle }) =>
      html.replace(/<link rel="stylesheet"[^>]*href="\/([^"]+\.css)"[^>]*>/g, (tag, file) => {
        const css = bundle?.[file]?.source;
        return css ? `<style>${css}</style>` : tag;
      }),
  },
});

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), inlineCss()],
});
