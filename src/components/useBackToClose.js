import { useEffect, useRef } from "react";

// Phones' back button (and the browser's) closes the top-most popup instead of leaving the site.
// One shared listener and a stack, so nested popups close one at a time.
const stack = [];
let ignore = 0;
let installed = false;

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select, video[controls], [tabindex]:not([tabindex="-1"])';

// Tab goes round inside the popup on top, so the keyboard never lands on the page hidden behind it.
const keepTabInside = (e) => {
  if (e.key !== "Tab") return;
  const dialogs = document.querySelectorAll('[aria-modal="true"]');
  const top = dialogs[dialogs.length - 1];
  if (!top) return;
  const items = [...top.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length);
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  const inside = top.contains(document.activeElement);
  if (e.shiftKey ? !inside || document.activeElement === first : !inside || document.activeElement === last) {
    e.preventDefault();
    (e.shiftKey ? last : first).focus();
  }
};

const install = () => {
  if (installed || typeof window === "undefined") return;
  installed = true;
  window.addEventListener("keydown", keepTabInside);
  window.addEventListener("popstate", () => {
    if (ignore > 0) {
      ignore -= 1;
      return;
    }
    // Taking it off the stack is how its cleanup knows back already closed it.
    const top = stack.pop();
    if (top) top.close();
  });
};

const useBackToClose = (onClose) => {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  // What had focus when the popup opened, so closing it puts the reader back where they were.
  const openerRef = useRef(null);
  if (!openerRef.current && typeof document !== "undefined") openerRef.current = document.activeElement;

  useEffect(() => {
    install();
    const entry = { close: () => closeRef.current() };
    stack.push(entry);
    window.history.pushState({ ...(window.history.state || {}), popup: stack.length }, "");
    const opener = openerRef.current;
    return () => {
      if (opener?.isConnected) opener.focus({ preventScroll: true });
      const i = stack.indexOf(entry);
      if (i === -1) return; // closed by the back button: its history entry is already gone
      // Closed with a button or Escape: drop the history entry we added, without closing anything else.
      stack.splice(i, 1);
      ignore += 1;
      window.history.back();
    };
  }, []);
};

export default useBackToClose;
