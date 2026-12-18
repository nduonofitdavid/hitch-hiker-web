import { ArrowDown, ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import Footer from "../components/footer";
import GettingAround from "../components/gettingAround";
import TransitArtwork from "../components/transitArtwork";
import type { Feature } from "../components/featureDialog";

const Landing = ({ onOpenFeature }: { onOpenFeature: (feature: Feature) => void }) => (
  <LazyMotion features={domAnimation}>
    <MotionConfig reducedMotion="user">
      <main id="main-content">
        <section
          className="page-container relative grid grid-cols-1 items-center gap-2 pt-[132px] pb-[68px] tablet:grid-cols-[1.05fr_1fr] tablet:gap-6 tablet:pt-[150px] tablet:pb-[95px] desktop:pt-[146px] desktop:pb-[84px]"
          aria-labelledby="hero-title"
        >
          <div className="relative z-1 pb-2 tablet:pb-[25px]">
            <span className="eyebrow mb-[23px] rounded-full bg-selected-item px-3 py-2 text-[10px] text-primary tablet:mb-[27px] tablet:text-[11px]">
              <MapPin size={14} aria-hidden="true" /> Abuja, made a little easier
            </span>
            <h1 className="text-[clamp(40px,11vw,76px)] leading-[1.02] font-semibold tracking-[-0.065em] tablet:text-[clamp(52px,7.1vw,72px)] desktop:text-[clamp(64px,6.8vw,86px)]" id="hero-title">
              Your city.<br /><span className="whitespace-nowrap text-primary">Your next stop.</span>
            </h1>
            <p className="mt-[23px] max-w-[420px] text-[17px] leading-[1.65] tracking-[-0.015em] text-secondary-text tablet:mt-7 tablet:max-w-[390px] tablet:text-base desktop:text-lg">
              Find your way across Abuja. Explore public transport routes, compare estimated fares, and know where to board.
            </p>
            <div className="mt-[27px] flex flex-wrap items-center gap-[22px] tablet:mt-[31px] tablet:gap-3 desktop:gap-[25px]">
              <button className="button-primary" onClick={() => onOpenFeature("planner")}>
                Plan a trip <ArrowUpRight size={21} aria-hidden="true" />
              </button>
              <a className="inline-flex min-h-11 items-center gap-[11px] text-xs text-secondary-text hover:text-primary desktop:text-[13px]" href="#about">
                Meet Hitch Hiker <ArrowDown size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
          <m.figure
            className="relative isolate mt-1 w-[calc(100%_+_24px)] min-w-0 max-w-[480px] justify-self-center tablet:m-0 tablet:w-[112%] tablet:max-w-none"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7 }}
          >
            <TransitArtwork />
          </m.figure>
          <div className="absolute bottom-0 flex w-full items-center justify-between border-t border-divider py-3 text-[10px] text-secondary-text tablet:py-[18px] tablet:text-[11px]">
            <span>Less wondering. More getting there.</span>
            <a className="grid min-h-8 min-w-11 place-items-center" href="#about" aria-label="Explore Hitch Hiker"><ArrowDown size={19} aria-hidden="true" /></a>
          </div>
        </section>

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
