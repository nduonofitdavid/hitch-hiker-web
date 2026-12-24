import { motion, useReducedMotion } from "motion/react";

import coverageMap from "../assets/images/optimized/coverage.webp";

const Coverage = () => {
  const shouldReduceMotion = useReducedMotion() ?? false;

  return (
    <section
      id="coverage"
      aria-labelledby="coverage-heading"
      data-nav-theme="light"
      className="relative rounded-t-[2rem] bg-white text-black sm:rounded-t-[2.5rem]"
    >
      <div
        className="
          mx-auto w-full max-w-[1200px]
          px-5 py-[clamp(72px,11vw,152px)]
          sm:px-8
          lg:px-12
        "
      >
        {/* Statement and explanation */}
        <div className="grid grid-cols-1 gap-y-6 lg:grid-cols-12 lg:items-end">
          <h2
            id="coverage-heading"
            className="
              max-w-[12ch] text-balance
              text-[clamp(2rem,1rem+4vw,4.25rem)]
              font-semibold leading-[1.04] tracking-[-0.045em]
              lg:col-span-7
            "
          >
            Starting in Abuja.
          </h2>

          <p
            className="
              max-w-[30rem]
              text-[clamp(1rem,0.94rem+0.3vw,1.1875rem)]
              leading-[1.6] text-black/60
              lg:col-span-4 lg:col-start-9
            "
          >
            Every city has its own transport network. Hitch Hiker’s first
            coverage is in Abuja, with more Nigerian cities to follow as
            reliable transport information is collected and reviewed.
          </p>
        </div>

        {/* Map: slides up into place as a single, whole piece */}
        <figure className="mt-[clamp(40px,6vw,80px)]">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 64 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.9,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="
              relative aspect-[4/3] w-full overflow-hidden
              rounded-[clamp(20px,3.2vw,40px)] bg-black/[0.06]
              sm:aspect-[3/2]
              lg:aspect-[2/1]
            "
          >
            <img
              src={coverageMap}
              alt="Hitch Hiker transport coverage map showing routes and connections across Abuja"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </motion.div>

          <figcaption className="mt-4 flex items-center gap-2.5 text-sm text-black/60">
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full bg-black"
            />
            Current coverage: Abuja, FCT
          </figcaption>
        </figure>
      </div>
    </section>
  );
};

export default Coverage;
