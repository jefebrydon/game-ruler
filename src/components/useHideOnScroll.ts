"use client";

import { useEffect, useState, type RefObject } from "react";

/** The header always shows above this depth, so the Sign Up glow can finish fading. */
const ALWAYS_SHOWN_ABOVE = 320;
/** Continuous downward travel needed to hide; filters trackpad and touch jitter. */
const HIDE_AFTER_PX = 8;
/** Upward travel needed to reveal; small so it returns as soon as you scroll up. */
const SHOW_AFTER_PX = 4;

/** Clamped so iOS rubber-banding past either end never reads as a direction change. */
function clampedScrollY(): number {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return Math.min(Math.max(window.scrollY, 0), Math.max(max, 0));
}

/**
 * Hide on scroll down, show on scroll up. Tabbing into the header also reveals it.
 * Follows the Amaze Gifts global nav.
 */
export function useHideOnScroll(headerRef: RefObject<HTMLElement | null>): boolean {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = clampedScrollY();
    let travel = 0;
    let frame = 0;

    const update = (): void => {
      frame = 0;
      const y = clampedScrollY();
      const delta = y - last;
      last = y;
      if (y < ALWAYS_SHOWN_ABOVE) {
        travel = 0;
        setHidden(false);
        return;
      }
      if (delta === 0) return;
      // Distance accumulates per direction and restarts when the direction flips
      if (Math.sign(delta) !== Math.sign(travel)) travel = 0;
      travel += delta;
      if (travel > HIDE_AFTER_PX) setHidden(true);
      else if (travel < -SHOW_AFTER_PX) setHidden(false);
    };

    const onScroll = (): void => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onFocusIn = (): void => setHidden(false);
    const header = headerRef.current;

    window.addEventListener("scroll", onScroll, { passive: true });
    header?.addEventListener("focusin", onFocusIn);
    return () => {
      window.removeEventListener("scroll", onScroll);
      header?.removeEventListener("focusin", onFocusIn);
      cancelAnimationFrame(frame);
    };
  }, [headerRef]);

  return hidden;
}
