import { useEffect, useRef, type ReactNode } from "react";

// How far the second section overlaps the first, matching the -mt-11 on it.
const OVERLAP = 44;

/*
 * Pins the first section while the second slides up over it. The first one
 * shrinks and dims a little on the way, through its [data-sink] element. The
 * id sits on the wrapper because a link to a pinned section would land wrong.
 */
const StackedSections = ({ id, under, over }: { id: string; under: ReactNode; over: ReactNode }) => {
  const underRef = useRef<HTMLDivElement>(null);
  const overRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const underElement = underRef.current;
    const overElement = overRef.current;
    if (!underElement || !overElement) return;

    const sink = underElement.querySelector<HTMLElement>("[data-sink]");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const update = () => {
      const height = underElement.offsetHeight;
      // Taller than the screen: pin it once its last line is in view.
      underElement.style.top = `${Math.min(0, window.innerHeight - height)}px`;
      if (!sink) return;
      const covered = underElement.getBoundingClientRect().bottom - OVERLAP - overElement.getBoundingClientRect().top;
      const progress = reduceMotion.matches ? 0 : Math.min(1, Math.max(0, covered / (height * 0.8)));
      sink.style.scale = String(1 - progress * 0.07);
      sink.style.opacity = String(1 - progress * 0.55);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    update();
    const observer = new ResizeObserver(schedule);
    observer.observe(underElement);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div id={id} className="relative">
      <div ref={underRef} className="sticky top-0 z-0">{under}</div>
      <div ref={overRef} className="relative z-1 -mt-8 min-[521px]:-mt-11">{over}</div>
    </div>
  );
};

export default StackedSections;
