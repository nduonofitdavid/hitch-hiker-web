import { ArrowRight } from "lucide-react";
import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import Footer from "../components/footer";
import GettingAround from "../components/gettingAround";
import type { Feature } from "../components/featureDialog";
import Hero from "../components/hero.component";
import Reveal from "../components/reveal.component";
import ProductInfo from "../components/productinfo.component";
import Coverage from "../components/coverage.component";

const Landing = ({ onOpenFeature }: { onOpenFeature: (feature: Feature) => void }) => (
  <LazyMotion features={domAnimation}>
    <MotionConfig reducedMotion="user">
      <main id="main-content" className="bg-black">
        <Reveal>
          <Hero />
        </Reveal>
        <ProductInfo />
        <Coverage />
        <GettingAround onOpenFeature={onOpenFeature} />

        <section className="page-container relative mb-[38px] flex flex-col items-start justify-between gap-[25px] overflow-hidden rounded-xl border border-primary/10 bg-linear-to-br from-selected-item to-cta-surface px-[25px] pt-8 pb-[60px] tablet:mb-[70px] tablet:flex-row tablet:items-center tablet:gap-8 tablet:rounded-2xl tablet:px-9 tablet:pt-[38px] tablet:pb-[66px] desktop:px-[52px] desktop:pt-12 desktop:pb-[75px]" aria-labelledby="planner-title">
          <div>
            <span className="eyebrow">Where are you headed?</span>
            <h2 className="mt-[15px] text-[clamp(28px,7.3vw,38px)] leading-[1.12] font-semibold tracking-[-0.055em] tablet:mt-[18px] tablet:text-[clamp(30px,3.7vw,46px)]" id="planner-title">
              The city is yours.<br />Find your way through it.
            </h2>
          </div>
          <button className="button-primary min-w-[205px] shrink-0 tablet:min-w-0" onClick={() => onOpenFeature("planner")}>
            Let’s plan a trip <ArrowRight size={21} aria-hidden="true" />
          </button>
        </section>
      </main>
      <Footer onOpenFeature={onOpenFeature} />
    </MotionConfig>
  </LazyMotion>
);

export default Landing;
