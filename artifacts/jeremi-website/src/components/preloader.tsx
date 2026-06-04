import { useEffect } from "react";

const MIN_DURATION = 1900;
const FADE_DURATION = 600;
const mountedAt = performance.now();

export function Preloader() {
  useEffect(() => {
    const elapsed = performance.now() - mountedAt;
    const wait = Math.max(0, MIN_DURATION - elapsed);
    const hideTimer = window.setTimeout(() => {
      const el = document.getElementById("jeremi-preloader");
      // Unlock scroll right when the fade starts.
      document.documentElement.classList.remove("jp-loading");
      if (!el) return;
      el.classList.add("is-hidden");
      window.setTimeout(() => {
        el.parentNode?.removeChild(el);
      }, FADE_DURATION + 50);
    }, wait);
    return () => window.clearTimeout(hideTimer);
  }, []);

  return null;
}
