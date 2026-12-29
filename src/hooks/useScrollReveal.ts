import { useLayoutEffect, useRef } from "react";

const REVEALED = "h1, h2, h3, p, form, a, button, [data-reveal='on']";

const headingFrames: Keyframe[] = [
  { opacity: 0, transform: "translateY(28px)", filter: "blur(6px)" },
  { opacity: 1, transform: "none", filter: "blur(0)" },
];
const textFrames: Keyframe[] = [
  { opacity: 0, transform: "translateY(16px)" },
  { opacity: 1, transform: "none" },
];

/*
 * Fades text and controls in the first time they scroll into view, a beat
 * apart when several arrive together. Applies to everything inside the
 * returned ref except descendants of [data-reveal="off"]; mark anything else
 * that should fade in with [data-reveal="on"].
 */
export const useScrollReveal = <T extends HTMLElement>() => {
  const rootRef = useRef<T>(null);

  // A layout effect, so nothing is painted before it is hidden.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animations = new Map<Element, Animation>();
    for (const element of root.querySelectorAll(REVEALED)) {
      // Anything inside an element that already animates moves with it.
      if (element.parentElement?.closest(REVEALED) || element.closest('[data-reveal="off"]')) continue;

      const isHeading = element.matches("h1, h2");
      const animation = element.animate(isHeading ? headingFrames : textFrames, {
        duration: isHeading ? 900 : 650,
        easing: "cubic-bezier(.2,.7,.2,1)",
        fill: "both",
      });
      animation.pause();
      // Hand the element back to its own styles once it has arrived.
      animation.onfinish = () => animation.cancel();
      animations.set(element, animation);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
          .forEach(({ target }, index) => {
            const animation = animations.get(target);
            animation?.effect?.updateTiming({ delay: Math.min(index, 8) * 90 });
            animation?.play();
            observer.unobserve(target);
          });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.15 },
    );
    animations.forEach((_, element) => observer.observe(element));

    return () => {
      observer.disconnect();
      animations.forEach((animation) => animation.cancel());
    };
  }, []);

  return rootRef;
};
