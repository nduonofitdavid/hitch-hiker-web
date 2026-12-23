import { useRef } from "react";
import { Link } from "react-router";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

import TwoPhones from "./twophones.component";

const Hero = () => {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        tl.from(".hero-line", { yPercent: 110, duration: 1, stagger: 0.09 })
          .from(
            ".hero-fade",
            { autoAlpha: 0, duration: 0.7, stagger: 0.1 },
            "-=0.55",
          )
          .from(".hero-phones", { autoAlpha: 0, x: 32, duration: 1.1 }, "<");
      });

      return () => mm.revert();
    },
    { scope },
  );

  return (
    <section
      ref={scope}
      aria-labelledby="hero-heading"
      data-nav-theme="dark"
      className="relative isolate overflow-hidden bg-black text-white"
    >
      {/* A faint pool of light behind the phones */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute -right-[10%] top-1/2 -z-10
          h-[80%] w-[70%] -translate-y-1/2
          bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.08)_0%,transparent_65%)]
        "
      />

      <div
        className="
          mx-auto grid min-h-svh w-full max-w-[1200px]
          grid-cols-1 content-center items-center gap-y-12
          px-5 pb-[clamp(64px,10svh,112px)] pt-[clamp(96px,16svh,144px)]
          sm:px-8
          lg:px-12
          sm:landscape:grid-cols-12 sm:landscape:gap-x-8
        "
      >
        {/* Words */}
        <div className="max-w-[34rem] sm:landscape:col-span-6">
          <h1
            id="hero-heading"
            className="text-[clamp(2.75rem,1rem+5.6vw,5.5rem)] font-semibold leading-[1.02] tracking-[-0.05em]"
          >
            <span className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
              <span className="hero-line block">Find your</span>
            </span>
            <span className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
              <span className="hero-line block">way around.</span>
            </span>
          </h1>

          <p className="hero-fade mt-6 max-w-[27rem] text-[clamp(1.0625rem,0.97rem+0.4vw,1.25rem)] leading-[1.5] text-white/70">
            Plan a public transport journey and know where to board, transfer
            and get off. Built for Nigerian cities, starting with Abuja.
          </p>

          <div className="hero-fade mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              to="/dashboard"
              className="inline-flex h-12 items-center rounded-full bg-action text-white px-7 text-[15px] font-medium text-black transition-colors duration-200 hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Plan a journey
            </Link>

            <a
              href="#coverage"
              className="text-[15px] font-medium text-white/70 underline decoration-white/30 underline-offset-[6px] transition-colors duration-200 hover:text-white hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              See where it works
            </a>
          </div>
        </div>

        {/* Phones */}
        <div className="hero-phones relative min-w-0 sm:landscape:col-span-6">
          <TwoPhones />
        </div>
      </div>
    </section>
  );
};

export default Hero;
