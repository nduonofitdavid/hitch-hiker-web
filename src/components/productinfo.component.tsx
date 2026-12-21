import {
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";

import { useScrollProgress } from "./scrollfade.component";

import tripHistory from "../assets/images/optimized/trips.webp";
import journeyPlanner from "../assets/images/optimized/journey-planner.webp";
import journeyReview from "../assets/images/optimized/journey-price-clean.webp";

const productFeatures = [
  {
    image: journeyPlanner,
    title: "Plan a journey",
    description:
      "Choose a starting point and destination to explore available journeys.",
    alt: "Hitch Hiker journey planning interface",
  },
  {
    image: journeyReview,
    title: "Review your route",
    description:
      "See your stops, transfers and walking connections along the route.",
    alt: "Hitch Hiker route and journey review interface",
  },
  {
    image: tripHistory,
    title: "View past trips",
    description:
      "Revisit previous journeys and access their details when needed.",
    alt: "Hitch Hiker trip history interface",
  },
] as const;

/*
 * Scroll timing for each slide. `y` values are multiples of the travel
 * distance (so -1 means "full travel upwards") and are zeroed when the
 * visitor prefers reduced motion.
 */
const slideTimings = [
  {
    input: [0, 0.045, 0.285, 0.375],
    opacity: [1, 1, 1, 0],
    y: [0, 0, 0, -1],
    scale: [1, 1, 1, 0.96],
  },
  {
    input: [0.285, 0.375, 0.62, 0.71],
    opacity: [0, 1, 1, 0],
    y: [1, 0, 0, -1],
    scale: [0.96, 1, 1, 0.96],
  },
  {
    input: [0.62, 0.72, 1],
    opacity: [0, 1, 1],
    y: [1, 0, 0],
    scale: [0.96, 1, 1],
  },
] as const;

const TRAVEL_DISTANCE = 44;

/*
 * A line along the bottom edge of the screen that fills from left to right
 * as the section plays. Thick enough to read, translucent so it stays quiet.
 */
const ScrollLine = ({ progress }: { progress: MotionValue<number> }) => {
  // Fills completely by 94% of the scroll, then fades away over the last
  // stretch, so it is already gone when the section lets go of the screen
  // and never shows through the rounded corners of the next section.
  const fill = useTransform(progress, [0, 0.94], [0, 1]);
  const opacity = useTransform(progress, [0.94, 1], [1, 0]);

  return (
    <motion.div
      aria-hidden="true"
      style={{ opacity }}
      className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] bg-white/[0.14]"
    >
      <motion.span
        style={{ scaleX: fill }}
        className="block h-full w-full origin-left bg-white/50"
      />
    </motion.div>
  );
};

type ProductFeatureSlideProps = {
  progress: MotionValue<number>;
  index: number;
  reduceMotion: boolean;
};

const ProductFeatureSlide = ({
  progress,
  index,
  reduceMotion,
}: ProductFeatureSlideProps) => {
  const feature = productFeatures[index];
  const timing = slideTimings[index];

  const input = [...timing.input];
  const opacityRange = [...timing.opacity];
  const yRange = timing.y.map((v) => (reduceMotion ? 0 : v * TRAVEL_DISTANCE));
  const scaleRange = timing.scale.map((v) => (reduceMotion ? 1 : v));

  const opacity = useTransform(progress, input, opacityRange);
  const y = useTransform(progress, input, yRange);
  const scale = useTransform(progress, input, scaleRange);

  return (
    <motion.div
      role="group"
      aria-label={feature.title}
      style={{ opacity, y, scale }}
      className="
        pointer-events-none absolute inset-0 mx-auto
        flex max-w-[1200px] flex-col items-center justify-center
        gap-[clamp(14px,3svh,32px)]
        px-5 py-[clamp(8px,2svh,28px)]
        text-center will-change-transform
        sm:px-8
        lg:px-12
        landscape:flex-row landscape:gap-[clamp(32px,8vw,120px)]
        landscape:text-left
      "
    >
      {/* Product image: fills whatever space the text leaves behind */}
      <div
        className="
          flex min-h-0 w-full flex-1 items-center justify-center
          landscape:h-full landscape:w-auto landscape:max-w-[50%]
          landscape:flex-none
        "
      >
        <img
          src={feature.image}
          alt={feature.alt}
          draggable={false}
          loading={index === 0 ? "eager" : "lazy"}
          decoding="async"
          className="
            h-full max-h-full w-auto max-w-full select-none
            object-contain
            lg:max-h-[640px]
          "
        />
      </div>

      {/* Feature description */}
      <div
        className="
          w-full max-w-[26rem] shrink-0
          landscape:w-auto landscape:max-w-[min(24rem,38vw)]
        "
      >
        <h3 className="text-[clamp(1.25rem,0.6rem+2.1vw,2.5rem)] font-semibold leading-[1.15] tracking-[-0.04em]">
          {feature.title}
        </h3>

        <p className="mx-auto mt-[clamp(8px,1.6svh,16px)] max-w-[24rem] text-[clamp(0.875rem,0.78rem+0.3vw,1.0625rem)] leading-[1.65] text-white/60 landscape:mx-0">
          {feature.description}
        </p>
      </div>
    </motion.div>
  );
};

const ProductInfo = () => {
  const progress = useScrollProgress();
  const shouldReduceMotion = useReducedMotion() ?? false;

  return (
    <section
      id="product-info"
      aria-labelledby="product-heading"
      data-nav-theme="dark"
      className="
        relative flex h-full min-h-0 w-full flex-col
        overflow-hidden bg-black text-white
      "
    >
      {/* A faint pool of light behind the product */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute left-1/2 top-[58%]
          h-[70%] w-[90%] max-w-[1100px]
          -translate-x-1/2 -translate-y-1/2
          bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.07)_0%,transparent_65%)]
        "
      />

      {/* Section heading */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: "easeOut" }}
        className="
          relative z-20 mx-auto w-full max-w-[1200px] shrink-0
          px-5 pt-[max(clamp(76px,11svh,104px),calc(env(safe-area-inset-top)+64px))]
          text-center
          sm:px-8
          lg:px-12
        "
      >
        <h2
          id="product-heading"
          className="text-[clamp(1.375rem,0.8rem+2vw,2.5rem)] font-semibold leading-tight tracking-[-0.045em]"
        >
          Plan, review and revisit journeys.
        </h2>
      </motion.div>

      {/* Scroll-driven product presentation */}
      <div
        className="relative min-h-0 flex-1"
        style={{
          paddingLeft: "env(safe-area-inset-left)",
          paddingRight: "env(safe-area-inset-right)",
        }}
      >
        <div className="absolute inset-0">
          {productFeatures.map((feature, index) => (
            <ProductFeatureSlide
              key={feature.title}
              progress={progress}
              index={index}
              reduceMotion={shouldReduceMotion}
            />
          ))}
        </div>
      </div>

      {/* Scroll progress, edge to edge */}
      <ScrollLine progress={progress} />
    </section>
  );
};

export default ProductInfo;
