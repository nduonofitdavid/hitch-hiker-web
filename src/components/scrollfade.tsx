import { createContext, useContext, useRef, type ReactNode } from "react";

import {
  useReducedMotion,
  useScroll,
  useSpring,
  type MotionValue,
} from "motion/react";

const ScrollProgressContext = createContext<MotionValue<number> | null>(null);

export const useScrollProgress = () => {
  const progress = useContext(ScrollProgressContext);

  if (!progress) {
    throw new Error(
      "useScrollProgress must be used within a ScrollFade component.",
    );
  }

  return progress;
};

type ScrollFadeProps = {
  children: ReactNode;
  className?: string;
  stickyClassName?: string;
};

const ScrollFade = ({
  children,
  className = "",
  stickyClassName = "",
}: ScrollFadeProps) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion() ?? false;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const progress = useSpring(scrollYProgress, {
    stiffness: shouldReduceMotion ? 1000 : 90,
    damping: shouldReduceMotion ? 100 : 30,
    restDelta: 0.001,
  });

  return (
    <div ref={sectionRef} className={`relative h-[300svh] w-full ${className}`}>
      <ScrollProgressContext.Provider value={progress}>
        <div
          className={`sticky top-0 h-svh w-full overflow-hidden ${stickyClassName}`}
        >
          {children}
        </div>
      </ScrollProgressContext.Provider>
    </div>
  );
};

export default ScrollFade;
