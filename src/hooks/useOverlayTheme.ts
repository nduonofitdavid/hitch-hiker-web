import { useLayoutEffect, useState, type RefObject } from "react";
import { lookInSession } from "../common/session";

export type OverlayTheme = "light" | "dark";

// Used when nothing underneath has a data-nav-theme (e.g. dashboard screens).
const savedTheme = (): OverlayTheme =>
  lookInSession("hitch-hiker-theme") === "light" ? "light" : "dark";

// Like the navbar: reads the data-nav-theme of whatever is behind the element.
export function useOverlayTheme(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
) {
  const [theme, setTheme] = useState<OverlayTheme>(savedTheme);

  useLayoutEffect(() => {
    if (!active) return;

    const sample = () => {
      const card = ref.current;
      if (!card) return;

      const { left, top, width, height } = card.getBoundingClientRect();
      const stack = document.elementsFromPoint(
        left + width / 2,
        top + height / 2,
      );

      for (const element of stack) {
        if (card.contains(element)) continue;
        const themed = element.closest<HTMLElement>("[data-nav-theme]");
        if (themed) {
          setTheme(themed.dataset.navTheme === "light" ? "light" : "dark");
          return;
        }
      }
      setTheme(savedTheme());
    };

    sample();
    // The timer catches page changes and theme switches that don't scroll.
    const timer = window.setInterval(sample, 400);
    // `true` also catches scrolling inside dashboard panels.
    window.addEventListener("scroll", sample, { capture: true, passive: true });
    window.addEventListener("resize", sample);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("scroll", sample, { capture: true });
      window.removeEventListener("resize", sample);
    };
  }, [ref, active]);

  return theme;
}
