import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import TextPlugin from "gsap/TextPlugin";

import TwoPhones from "./twophones.component";
gsap.registerPlugin(TextPlugin);

const Hero = () => {
  useGSAP(() => {
    gsap.fromTo(".stagger-me", {
      opacity: 0,
      y: 20,
    }, {
      opacity: 1,
      y: 0,
      duration: 0.4,
      stagger: 0.1
    });
  }, []);
  return (
    <section
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-black text-white">
      <div className="mx-auto flex min-h-[100svh] w-full max-w-[1280px] flex-col items-center justify-center px-5 pb-10 pt-24 sm:px-8 sm:pt-28 lg:flex-row  lg:pl-32 lg:py-16">
        {/* Hero Content */}
        <div className="relative z-20 mt-20 lg:mt-0 w-full max-w-[420px] text-center lg:w-[390px] lg:shrink-0 lg:text-left">
          <h1
            className="stagger-me text-4xl font-bold uppercase leading-[1.08] tracking-[-0.045em] sm:text-5xl lg:text-[48px]">
            Find Your Way
            <br />
            Around
          </h1>

          <p className="stagger-me mx-auto mt-3 max-w-[390px] text-[13px] leading-[1.7] text-white/80 sm:text-sm lg:mx-0">
            Discover public transport connections, plan your journey, and know
            where to board, transfer and get off.
          </p>

          <p className="stagger-me mt-1.5 text-[11px] text-white/65 sm:text-xs">
            Built for Nigerian cities, starting with Abuja.
          </p>

          {/* CTA Buttons */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <a href="/dashboard" className="inline-flex min-h-[38px] items-center gap-3 rounded-[5px] bg-[#17446d] px-4 text-[11px] font-medium text-white transition-colors hover:bg-[#205985]">
              Plan a Journey
              <span aria-hidden="true">→</span>
            </a>

            <a href="#coverage" className="inline-flex min-h-[38px] items-center gap-3 rounded-[5px] bg-white px-4 text-[11px] font-medium text-black transition-colors hover:bg-gray-200">
              Explore Coverage
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        {/* Phone Mockups */}
        <div
          className="relative flex w-full min-w-0 items-center justify-center lg:flex-1">
          <TwoPhones />
        </div>
      </div>
      
      
    </section>
  );
};

export default Hero;
