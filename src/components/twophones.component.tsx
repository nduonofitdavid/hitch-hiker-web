import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

import firstPhone from "../assets/images/home-arrival.png";
import secondPhone from "../assets/images/journey-price-clean.png";

const TwoPhones = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion() ?? false;

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "end start"],
  });

  const frontY = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [40, -40],
  );
  const backY = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [-16, 16],
  );

  return (
    <div
      ref={stageRef}
      className="
        relative mx-auto max-w-full
        h-[clamp(340px,56svh,600px)]
        w-[clamp(316px,calc(56svh*0.93),558px)]
      "
    >
      {/* Back phone */}
      <motion.img
        src={secondPhone}
        alt="Hitch Hiker route and fare interface"
        draggable={false}
        style={{ y: backY }}
        className="absolute left-[34%] top-0 z-0 h-[86%] w-[62%] select-none object-contain"
      />

      {/* Front phone */}
      <motion.img
        src={firstPhone}
        alt="Hitch Hiker journey planning interface"
        draggable={false}
        style={{ y: frontY }}
        className="absolute left-[1%] top-[8%] z-10 h-[88%] w-[64%] select-none object-contain"
      />
    </div>
  );
};

export default TwoPhones;
