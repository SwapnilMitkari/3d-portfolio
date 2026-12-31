import { useEffect, useRef } from "react";
import { coverPage } from "./soundTurn";

// Phones' back button (and the browser's) closes the top-most popup instead of leaving the site.
// One shared listener and a stack, so nested popups close one at a time.
const stack = [];
let ignore = 0;
let installed = false;

const install = () => {
  if (installed || typeof window === "undefined") return;
  installed = true;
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

// covers: false for a small panel beside the page, which leaves the page in use and its sounds alone.
const useBackToClose = (onClose, covers = true) => {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    install();
    const uncover = covers ? coverPage() : null; // sounds from the page underneath stop
    const entry = { close: () => closeRef.current() };
    stack.push(entry);
    window.history.pushState({ ...(window.history.state || {}), popup: stack.length }, "");
    return () => {
      uncover?.();
      const i = stack.indexOf(entry);
      if (i === -1) return; // closed by the back button: its history entry is already gone
      // Closed with a button or Escape: drop the history entry we added, without closing anything else.
      stack.splice(i, 1);
      ignore += 1;
      window.history.back();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};

export default useBackToClose;
