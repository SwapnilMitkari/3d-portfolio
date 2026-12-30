import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { installTracking } from "./track";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

installTracking();

// Vercel Web Analytics: page views and a few named events, no cookies. Skipped on local builds.
// Until Analytics is switched on in Vercel, that address answers with this page instead of a script,
// so check what comes back before running it.
if (!/^(localhost|127\.|192\.168\.)/.test(window.location.hostname)) {
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.addEventListener("load", () =>
    setTimeout(async () => {
      try {
        const src = "/_vercel/insights/script.js";
        const res = await fetch(src);
        if (!/javascript/.test(res.headers.get("content-type") || "")) return;
        const s = document.createElement("script");
        s.defer = true;
        s.src = src;
        document.head.appendChild(s);
      } catch {
        /* analytics must never break the page */
      }
    }, 2500)
  );
}
