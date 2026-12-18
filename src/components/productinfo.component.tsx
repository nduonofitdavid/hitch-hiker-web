import {motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue} from "motion/react";
import { useRef } from "react";

import tripHistory from "../assets/images/optimized/trips.webp";
import journeyPlanner from "../assets/images/optimized/journey-planner.webp";
import journeyReview from "../assets/images/optimized/journey-price-clean.webp";

// Product features
const productFeatures = [
  {
    image: journeyPlanner,
    eyebrow: "JOURNEY PLANNING",
    title: "Plan a journey",
    description:
      "Choose where you're going and explore your available transport options before setting off.",
    alt: "Hitch Hiker journey planning interface",
  },
  {
    image: journeyReview,
    eyebrow: "ROUTE NAVIGATION",
    title: "Review a journey",
    description:
      "See your route laid out on the map, with stops, connections and important journey details in view.",
    alt: "Hitch Hiker route and journey review interface",
  },
  {
    image: tripHistory,
    eyebrow: "YOUR TRAVEL HISTORY",
    title: "View past trips",
    description:
      "Keep track of your previous journeys and easily revisit your trip information.",
    alt: "Hitch Hiker trip history interface",
  },
] as const;

// Individual scroll-driven phone slide
type MobileFeatureSlideProps = {
  progress: MotionValue<number>;
  index: number;
  reduceMotion: boolean;
};

const MobileFeatureSlide = ({
  progress,
  index,
  reduceMotion,
}: MobileFeatureSlideProps) => {
  const feature = productFeatures[index];

  // Each phone occupies one stage of the scroll sequence.
  const ranges =
    index === 0
      ? [0, 0.045, 0.285, 0.375]
      : index === 1
        ? [0.285, 0.375, 0.62, 0.71]
        : [0.62, 0.72, 1];

  // Fade in and out as the next phone takes over.
  const opacity = useTransform(
    progress,
    ranges,
    index === 0 ? [1, 1, 1, 0] : index === 1 ? [0, 1, 1, 0] : [0, 1, 1],
  );

  // Incoming phones rise from below.
  // Outgoing phones move upwards.
  const y = useTransform(
    progress,
    ranges,
    reduceMotion
      ? index === 0
        ? [0, 0, 0, 0]
        : index === 1
          ? [0, 0, 0, 0]
          : [0, 0, 0]
      : index === 0
        ? [0, 0, 0, -75]
        : index === 1
          ? [75, 0, 0, -75]
          : [75, 0, 0],
  );

  // A subtle scale effect gives the entering phone a little pop.
  const scale = useTransform(
    progress,
    ranges,
    reduceMotion
      ? index === 0
        ? [1, 1, 1, 1]
        : index === 1
          ? [1, 1, 1, 1]
          : [1, 1, 1]
      : index === 0
        ? [1, 1, 1, 0.96]
        : index === 1
          ? [0.96, 1, 1, 0.96]
          : [0.96, 1, 1],
  );

  return (
    <motion.div
      aria-label={`${feature.title}`}
      style={{
        opacity,
        y,
        scale,
      }}
      className="
        absolute inset-0
        flex flex-col items-center justify-center
        px-5 text-center
        will-change-transform
      "
    >
      {/* Phone image */}
      <div
        className="
          relative flex items-center justify-center
          shrink-0
        "
      >
        <img
          src={feature.image}
          alt={feature.alt}
          draggable={false}
          loading="lazy"
          decoding="async"
          className="
            relative z-10
            h-[min(55svh,470px)]
            w-auto max-w-[82vw]
            object-contain
            drop-shadow-[0_25px_35px_rgba(0,0,0,0.5)]
            select-none
          "
        />
      </div>

      {/* Phone description */}
      <div className="relative z-10 mt-3 max-w-[340px] sm:mt-5">
        <span
          className="
            text-[9px] font-semibold
            tracking-[0.2em] text-white/50
            sm:text-[10px]
          "
        >
          {"  "}·{"  "}
          {feature.eyebrow}
        </span>

        <h3
          className="
            mt-2 text-xl font-semibold
            leading-tight tracking-[-0.035em]
            sm:text-2xl
          "
        >
          {feature.title}
        </h3>

        <p
          className="
            mx-auto mt-2 max-w-[310px]
            text-xs leading-[1.8]
            text-white/65
            sm:text-sm
          "
        >
          {feature.description}
        </p>
      </div>
    </motion.div>
  );
};

// Mobile and tablet scroll experience
const MobileProductSequence = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion() ?? false;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Smooth out the scroll-linked animation.
  const progress = useSpring(scrollYProgress, {
    stiffness: shouldReduceMotion ? 1000 : 120,
    damping: shouldReduceMotion ? 100 : 30,
    restDelta: 0.001,
  });

  return (
    <div ref={containerRef} className="relative h-[400svh] xl:hidden">
      {/* Sticky presentation area */}
      <div
        className="
          sticky top-0
          h-[100svh] w-full
          overflow-hidden
        "
      >
        {/* Ambient glow */}
        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            left-1/2 top-[42%]
            h-[65%] w-[95%]
            -translate-x-1/2 -translate-y-1/2
            rounded-full
            bg-[radial-gradient(ellipse_at_center,rgba(2,10,19,0.65)_0%,rgba(2,10,19,0.2)_48%,transparent_75%)]
            blur-3xl
          "
        />

        {/* Scroll-driven feature slides */}
        {productFeatures.map((feature, index) => (
          <MobileFeatureSlide
            key={index}
            progress={progress}
            index={index}
            reduceMotion={shouldReduceMotion}
          />
        ))}

        {/* Subtle scroll indicator */}
        <div
          className="
            pointer-events-none absolute
            bottom-5 left-1/2
            flex -translate-x-1/2
            flex-col items-center gap-2
            text-white/40
          "
        >
          <span className="text-[9px] uppercase tracking-[0.2em]">
            Keep exploring
          </span>

          <motion.div
            aria-hidden="true"
            animate={shouldReduceMotion ? undefined : { y: [0, 5, 0] }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="
              h-6 w-px bg-gradient-to-b
              from-white/50 to-transparent
            "
          />
        </div>
      </div>
    </div>
  );
};

const ProductInfo = () => {
  const shouldReduceMotion = useReducedMotion() ?? false;

  return (
    <section
      id="product-info"
      aria-labelledby="product-heading"
      className="
        relative isolate
        bg-[#173f64] text-white
      "
    >
      {/* Ambient lighting */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          left-1/2 top-[55%]
          h-[550px] w-[90%]
          -translate-x-1/2 -translate-y-1/2
          rounded-full
          bg-[radial-gradient(ellipse_at_center,rgba(2,10,19,0.3)_0%,transparent_70%)]
          blur-3xl
        "
      />

      {/* Section heading */}
      <div
        className="
          relative z-10 mx-auto
          max-w-[1280px]
          px-5 pt-16
          text-center
          sm:px-8 sm:pt-20
          lg:pt-24
        "
      >
        <motion.div
          initial={{
            opacity: 0,
            y: shouldReduceMotion ? 0 : 18,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.65,
            ease: "easeOut",
          }}
        >
          <h2
            id="product-heading"
            className="
              text-2xl font-semibold
              leading-tight tracking-[-0.04em]
              sm:text-3xl
            "
          >
            Your journey, easier to understand.
          </h2>

          <p
            className="
              mx-auto mt-2 max-w-lg
              text-xs leading-relaxed
              text-white/65
              sm:text-sm
            "
          >
            Hitch Hiker brings the map, journey planning, and your trip history
            together.
          </p>
        </motion.div>
      </div>

      {/* Desktop product presentation */}
      <div
        className="
          relative z-10 mx-auto hidden
          w-full max-w-[1350px]
          grid-cols-3 items-end
          gap-8 px-12
          pb-24 pt-16
          xl:grid
          2xl:gap-12
        "
      >
        {productFeatures.map((feature, index) => (
          <motion.figure
            key={index}
            initial={{
              opacity: 0,
              y: shouldReduceMotion ? 0 : 35,
            }}
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.75,
              delay: shouldReduceMotion ? 0 : index * 0.12,
              ease: "easeOut",
            }}
            className={`
              relative flex min-w-0
              flex-col items-center
              ${index === 1 ? "z-10" : "z-0"}
              ${index === 1 ? "-translate-y-3" : ""}
            `}
          >
            {/* Device */}
            <div className="relative flex w-full justify-center">
              <img
                src={feature.image}
                alt={feature.alt}
                loading="lazy"
                decoding="async"
                draggable={false}
                className={`
                  relative z-10
                  w-full object-contain
                  select-none
                  drop-shadow-[0_30px_35px_rgba(0,0,0,0.48)]
                  ${
                    index === 1
                      ? "h-[min(75svh,650px)]"
                      : "h-[min(66svh,570px)]"
                  }
                  ${
                    index === 0
                      ? "xl:[transform:perspective(1200px)"
                      : ""
                  }
                  ${
                    index === 2
                      ? "xl:[transform:perspective(1200px)"
                      : ""
                  }
                `}
              />
            </div>

            {/* Device description */}
            <figcaption
              className="
                mt-5 max-w-[280px]
                text-center
              "
            >
              <span
                className="
                  text-[9px] font-semibold
                  tracking-[0.18em] text-white/45
                "
              >
                {feature.eyebrow}
              </span>

              <h3
                className="
                  mt-2 text-base font-semibold
                  tracking-[-0.025em]
                  2xl:text-lg
                "
              >
                {feature.title}
              </h3>

              <p
                className="
                  mt-2 text-xs leading-[1.8]
                  text-white/60
                "
              >
                {feature.description}
              </p>
            </figcaption>
          </motion.figure>
        ))}
      </div>

      {/* Mobile and tablet scroll presentation */}
      <MobileProductSequence />
    </section>
  );
};

export default ProductInfo;
