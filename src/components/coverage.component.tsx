import { motion, useReducedMotion } from "motion/react";
import coverageMap from "../assets/images/optimized/coverage.webp";

const Coverage = () => {
  const shouldReduceMotion = useReducedMotion();

  const reveal = {
    initial: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 24,
    },
    whileInView: {
      opacity: 1,
      y: 0,
    },
    viewport: {
      once: true,
      amount: 0.2,
    },
    transition: {
      duration: shouldReduceMotion ? 0 : 0.65,
      ease: "easeOut" as const,
    },
  };

  return (
    <section
      id="coverage"
      aria-labelledby="coverage-heading"
      className="
        relative isolate overflow-hidden
        border-y border-white/[0.07]
        bg-[#050505] text-white
      "
    >
      <div
        className="
          mx-auto grid w-full max-w-[1280px]
          items-center gap-8
          px-5 py-16
          sm:px-8 sm:py-20
          lg:grid-cols-[minmax(260px,0.72fr)_minmax(0,1.8fr)]
          lg:gap-14 lg:px-12 lg:py-24
        "
      >
        {/* Coverage information */}
        <motion.div {...reveal} className="relative z-10 max-w-[400px]">
          <span
            className="
              text-[11px] font-semibold uppercase
              tracking-[0.18em] text-white/55
            "
          >
            Coverage
          </span>

          <h2
            id="coverage-heading"
            className="
              mt-3 max-w-[390px]
              text-3xl font-semibold
              leading-[1.08] tracking-[-0.045em]
              sm:text-4xl
            "
          >
            Starting in Abuja.
            <span className="text-white/65"> Built for Nigerian cities.</span>
          </h2>

          <p
            className="
              mt-5 max-w-[360px]
              text-[13px] leading-[1.85]
              text-white/60 sm:text-sm
            "
          >
            Every city has its own transport network. Hitch Hiker is building
            its initial public transportation coverage in Abuja. The goal is to
            support more Nigerian cities as reliable transport information is
            collected and reviewed.
          </p>

          {/* Location indicator */}
          <div
            className="
              mt-7 inline-flex items-center gap-2
              rounded-full border border-white/10
              bg-white/[0.035] px-3 py-2
            "
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>

            <span className="text-[11px] font-medium text-white/75">
              Initial coverage · Abuja, FCT
            </span>
          </div>
        </motion.div>

        {/* Coverage Map */}
        <motion.div
          initial={{
            opacity: 0,
            y: shouldReduceMotion ? 0 : 28,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.8,
            delay: shouldReduceMotion ? 0 : 0.12,
            ease: "easeOut",
          }}
          className="
            relative min-w-0
            overflow-hidden rounded-2xl
            border border-white/10
            bg-[#171717]
            shadow-[0_25px_80px_rgba(0,0,0,0.35)]
            sm:rounded-3xl
          "
        >
          <img
            src={coverageMap}
            alt="Hitch Hiker transport coverage map showing routes and connections across Abuja"
            loading="lazy"
            decoding="async"
            className="
              block aspect-[1.35/1] w-full
              object-cover
              sm:aspect-[1.5/1]
            "
          />
        </motion.div>
      </div>
    </section>
  );
};

export default Coverage;
