import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import Footer from "../components/footer";
import type { Feature } from "../components/featureDialog";
import Hero from "../components/hero.component";
import ProductInfo from "../components/productinfo.component";
import Coverage from "../components/coverage.component";
import About from "../components/about.component";
import LandingContribute from "../components/landingcontribute.component";
import Faq from "../components/faq.component";
import ScrollFade from "../components/scrollfade.component";

type OpenFeature = (feature: Feature) => void;

const Closing = ({ onOpenFeature }: { onOpenFeature: OpenFeature }) => (
  <section
    aria-labelledby="planner-title"
    data-nav-theme="dark"
    className="relative -mt-8 rounded-t-[2rem] bg-black text-white sm:-mt-10 sm:rounded-t-[2.5rem]"
  >
    <div
      className="
        mx-auto w-full max-w-[1200px]
        px-5 py-[clamp(72px,11vw,152px)]
        sm:px-8
        lg:px-12
      "
    >
      <h2
        id="planner-title"
        className="text-[clamp(2rem,1rem+4.2vw,4.5rem)] font-semibold leading-[1.04] tracking-[-0.045em]"
      >
        <span className="block">The city is yours.</span>
        <span className="block">Find your way through it.</span>
      </h2>

      <button
        type="button"
        onClick={() => onOpenFeature("planner")}
        className="mt-10 inline-flex h-12 items-center rounded-full bg-action px-7 text-[15px] font-medium text-white transition-colors duration-200 hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        Let’s plan a trip
      </button>
    </div>
  </section>
);

const Landing = ({ onOpenFeature }: { onOpenFeature: OpenFeature }) => (
  <LazyMotion features={domAnimation}>
    <MotionConfig reducedMotion="user">
      <main id="main-content" className="bg-black">
        <Hero />

        <About />

        <ScrollFade
          className="-mt-8 sm:-mt-10"
          stickyClassName="rounded-t-[2rem] sm:rounded-t-[2.5rem]"
        >
          <ProductInfo />
        </ScrollFade>

        <Coverage />

        <div
          data-nav-theme="dark"
          className="relative -mt-8 rounded-t-[2rem] bg-black sm:-mt-10 sm:rounded-t-[2.5rem]"
        >
          
        </div>

        <LandingContribute onOpenFeature={onOpenFeature} />
        <Faq />

        <Closing onOpenFeature={onOpenFeature} />
      </main>

      <Footer onOpenFeature={onOpenFeature} />
    </MotionConfig>
  </LazyMotion>
);

export default Landing;
