
import { useRef } from "react";
import { Link } from "react-router";
import { motion, useInView, useReducedMotion } from "motion/react";

import type { Feature } from "./featureDialog";
import useAuth from "../hooks/useAuth";

const steps = [
  {
    title: "Share what you know",
    description:
      "Stops, routes, fares or corrections from your own journeys.",
  },
  {
    title: "It gets reviewed",
    description: "We review contributions as they come in.",
  },
  {
    title: "Journeys get clearer",
    description: "Everyone in your city gets better directions.",
  },
] as const;

const buttonClass =
  "inline-flex h-12 items-center rounded-full bg-black px-7 text-[15px] font-medium text-white transition-colors duration-200 hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black";

const LandingContribute = ({
  onOpenFeature,
}: {
  onOpenFeature: (feature: Feature) => void;
}) => {
  const { user } = useAuth();
  const shouldReduceMotion = useReducedMotion() ?? false;

  const routeRef = useRef<HTMLOListElement>(null);
  const isInView = useInView(routeRef, { once: true, amount: 0.4 });
  const isShown = shouldReduceMotion || isInView;

  return (
    <section
      id="contribute"
      aria-labelledby="contribute-heading"
      data-nav-theme="light"
      className="relative rounded-t-[2rem] bg-white text-black sm:rounded-t-[2.5rem]"
    >
      <div
        className="
          mx-auto w-full max-w-[1200px]
          px-5 pt-[clamp(72px,11vw,152px)] pb-[clamp(56px,8vw,112px)]
          sm:px-8
          lg:px-12
        "
      >
        {/* Statement, explanation and action */}
        <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:items-end">
          <h2
            id="contribute-heading"
            className="
              max-w-[14ch] text-balance
              text-[clamp(2rem,1rem+4vw,4.25rem)]
              font-semibold leading-[1.04] tracking-[-0.045em]
              lg:col-span-7
            "
          >
            You know how your city moves.
          </h2>

          <div className="max-w-[30rem] lg:col-span-4 lg:col-start-9">
            <p className="text-[clamp(1rem,0.94rem+0.3vw,1.1875rem)] leading-[1.6] text-black/60">
              Hitch Hiker is built on transport data collected locally. If you
              know the stops, routes and fares in your city, you can help
              others find their way.
            </p>

            <div className="mt-8">
              {user ? (
                <Link to="/dashboard/contribute" className={buttonClass}>
                  Start contributing
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenFeature("signin")}
                    className={buttonClass}
                  >
                    Create an account
                  </button>

                  <p className="mt-4 text-sm text-black/50">
                    You can register as a contributor when you sign up.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* The route: down the page on phones, across it on wide screens */}
        <ol
          ref={routeRef}
          className="mt-[clamp(48px,7vw,96px)] lg:grid lg:grid-cols-3"
        >
          {steps.map((step, index) => {
            const isLast = index === steps.length - 1;
            const delay = shouldReduceMotion ? 0 : index * 0.55;

            return (
              <li
                key={step.title}
                className="relative pb-10 pl-8 last:pb-0 lg:pb-0 lg:pl-0 lg:pr-10 lg:pt-9"
              >
                {/* Stop */}
                <motion.span
                  aria-hidden="true"
                  initial={{ opacity: shouldReduceMotion ? 1 : 0 }}
                  animate={{ opacity: isShown ? 1 : 0 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.4,
                    delay,
                  }}
                  className={
                    isLast
                      ? "absolute -left-px top-[calc(0.55rem-1px)] h-2.5 w-2.5 rounded-full border border-black bg-white lg:top-[-1px]"
                      : "absolute left-0 top-[0.55rem] h-2 w-2 rounded-full bg-black lg:top-0"
                  }
                />

                {/* Line to the next stop, down on phones */}
                {!isLast && (
                  <motion.span
                    aria-hidden="true"
                    initial={{ scaleY: shouldReduceMotion ? 1 : 0 }}
                    animate={{ scaleY: isShown ? 1 : 0 }}
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.55,
                      delay: delay + (shouldReduceMotion ? 0 : 0.15),
                      ease: "easeInOut",
                    }}
                    className="absolute -bottom-[0.8rem] left-[3.5px] top-[0.8rem] w-px origin-top bg-black lg:hidden"
                  />
                )}

                {/* Line to the next stop, across on wide screens */}
                {!isLast && (
                  <motion.span
                    aria-hidden="true"
                    initial={{ scaleX: shouldReduceMotion ? 1 : 0 }}
                    animate={{ scaleX: isShown ? 1 : 0 }}
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.55,
                      delay: delay + (shouldReduceMotion ? 0 : 0.15),
                      ease: "easeInOut",
                    }}
                    className="absolute left-1 top-[4px] hidden h-px w-full origin-left bg-black lg:block"
                  />
                )}

                <h3 className="text-lg font-semibold leading-snug tracking-[-0.02em]">
                  {step.title}
                </h3>
                <p className="mt-1.5 max-w-[22rem] text-[15px] leading-[1.6] text-black/60">
                  {step.description}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};

export default LandingContribute;