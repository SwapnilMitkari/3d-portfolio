// What visitors actually open, sent to Vercel Web Analytics as custom events.
// Vercel records custom events on the Pro plan; on Hobby these calls are simply ignored.
// Nothing personal is sent: only which section, case or button was used.

export const track = (name, data) => {
  try {
    window.va?.("event", { name, ...(data ? { data } : {}) });
  } catch {
    /* analytics must never break the page */
  }
};

const phone = () => window.matchMedia("(max-width: 639px)").matches;

export const installTracking = () => {
  // Any element can opt in with data-track="Event name" and an optional data-track-label.
  document.addEventListener(
    "click",
    (e) => {
      const tagged = e.target.closest?.("[data-track]");
      if (tagged) track(tagged.dataset.track, tagged.dataset.trackLabel ? { label: tagged.dataset.trackLabel } : undefined);

      // The links that turn a visit into a conversation, wherever they sit on the page.
      const link = e.target.closest?.("a[href]");
      if (!link) return;
      const href = link.getAttribute("href");
      const device = phone() ? "phone" : "desktop";
      if (/\.pdf$/i.test(href) && /resume/i.test(href)) track("Resume downloaded", { device });
      else if (href.includes("calendar.google.com")) track("Book 15 min clicked", { device });
      else if (href.startsWith("https://wa.me/")) track("WhatsApp clicked", { device });
      else if (href.startsWith("mailto:")) track("Email clicked", { device });
      else if (href.includes("linkedin.com/in/swapnil")) track("LinkedIn clicked", { device });
    },
    true
  );

  const on = (event, name, pick) => window.addEventListener(event, (e) => track(name, pick?.(e)));
  on("quick:open", "60-second view opened");
  on("chat:open", "Ask me opened");
  on("tour:start", "Tour started", () => ({ device: phone() ? "phone" : "desktop" }));
  on("story:open", "Film opened");
  on("stories:open", "Stories opened", (e) => ({ chapter: e.detail?.chapter || "all" }));
  // Opened from inside a phone story.
  on("case:open", "Case opened", (e) => ({ label: `Case ${(e.detail?.index ?? 0) + 1}`, from: e.detail?.from || "story" }));
  on("concept:open", "Concept opened", (e) => ({ label: e.detail?.brand, from: "story" }));
  on("payments:open", "Payment system opened", (e) => ({ label: e.detail?.id, from: "story" }));
};
