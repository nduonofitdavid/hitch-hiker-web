import { useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Bookmark, MapPinned, UsersRound } from "lucide-react";
import { useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import * as m from "motion/react-m";
import type { Feature } from "./featureDialog";

const chapters = [
  { label: "Find your way.", note: "A little local knowledge goes a long way." },
  { label: "Make it yours.", note: "Keep your everyday journeys close." },
  { label: "Pass it on.", note: "A better-connected city starts with all of us." },
];

const GettingAround = ({ onOpenFeature }: { onOpenFeature: (feature: Feature) => void }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [chapter, setChapter] = useState(0);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start 65%", "end 100%"] });
  const mainLine = useTransform(scrollYProgress, [0, 0.5], reducedMotion ? [1, 1] : [0.15, 1]);
  const savedStop = useTransform(scrollYProgress, [0.28, 0.48], [0, 1]);
  const communityLine = useTransform(scrollYProgress, [0.55, 0.85], reducedMotion ? [1, 1] : [0, 1]);

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    setChapter(progress < 0.32 ? 0 : progress < 0.66 ? 1 : 2);
  });

  const reveal = { opacity: 1, y: reducedMotion ? 0 : 20 };

  return (
    <section ref={sectionRef} className="page-container relative grid grid-cols-1 gap-0 pt-[30px] pb-[35px] tablet:grid-cols-2 tablet:gap-[54px] tablet:pt-20 tablet:pb-[55px] desktop:gap-[104px] desktop:pt-[100px] desktop:pb-[72px]" aria-label="Get to know Hitch Hiker">
      <aside className="story-visual sticky top-[76px] z-3 min-w-0 self-start bg-page py-3 tablet:top-[122px] tablet:z-auto tablet:bg-transparent tablet:py-0" aria-hidden="true">
        <div className="story-board relative flex min-h-[74px] items-center justify-between gap-3 rounded-xl bg-story-surface px-5 py-[15px] tablet:block tablet:min-h-0 tablet:rounded-[18px] tablet:px-[22px] tablet:pt-7 tablet:pb-[22px] desktop:px-7 desktop:pt-[34px] desktop:pb-[26px]">
          <div className="min-w-0">
            <span className="eyebrow hidden text-[9px] tracking-[0.065em] tablet:inline-flex tablet:max-w-[180px] tablet:leading-[1.7] desktop:max-w-none desktop:leading-normal">A city. A community. A way forward.</span>
            <m.h2 className="story-board-title m-0 text-[clamp(19px,5.1vw,24px)] leading-[1.1] font-semibold tracking-[-0.05em] whitespace-nowrap tablet:mt-[22px] tablet:text-[32px] tablet:whitespace-normal desktop:text-[clamp(32px,3.1vw,43px)]" key={chapter} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reducedMotion ? 0 : 0.25 }}>
              {chapters[chapter].label}
            </m.h2>
          </div>
          <svg className="story-diagram -mx-[5px] -my-3 block h-[58px] max-h-[240px] w-[90px] shrink-0 tablet:mx-0 tablet:mt-[22px] tablet:mb-3 tablet:h-auto tablet:w-full" viewBox="0 0 440 300" fill="none">
            <path d="M60 94H176Q218 94 218 136V166Q218 208 260 208H376" stroke="var(--color-story-line)" strokeWidth="8" strokeLinecap="round" />
            <path d="M218 164H300Q338 164 338 126V56" stroke="var(--color-story-line)" strokeWidth="6" strokeLinecap="round" />
            <m.path d="M60 94H176Q218 94 218 136V166Q218 208 260 208H376" stroke="var(--color-primary)" strokeWidth="8" strokeLinecap="round" style={{ pathLength: mainLine }} />
            <m.path d="M218 164H300Q338 164 338 126V56" stroke="var(--color-transit-accent)" strokeWidth="6" strokeLinecap="round" style={{ pathLength: communityLine }} />
            <g fill="var(--color-story-surface)" stroke="var(--color-primary)" strokeWidth="3">
              <circle cx="60" cy="94" r="12" />
              <circle cx="218" cy="164" r="17" />
              <circle cx="376" cy="208" r="12" />
            </g>
            <m.circle cx="218" cy="164" r="7" fill="var(--color-primary)" style={{ opacity: reducedMotion ? 1 : savedStop }} />
            <m.circle cx="338" cy="56" r="10" fill="var(--color-transit-accent)" style={{ opacity: reducedMotion ? 1 : communityLine }} />
            <g className="hidden tablet:block" fill="var(--color-secondary-text)" fontSize="11" fontWeight="500">
              <text x="60" y="130" textAnchor="middle">Find</text>
              <text x="193" y="158" textAnchor="end">Save</text>
              <text x="338" y="32" textAnchor="middle">Share</text>
            </g>
          </svg>
          <div className="hidden min-h-9 items-center gap-[9px] border-t border-story-divider pt-[18px] text-[11px] leading-normal text-secondary-text tablet:flex"><span className="size-1.5 shrink-0 rounded-full bg-primary" />{chapters[chapter].note}</div>
        </div>
        <span className="mt-4 hidden text-[10px] tracking-[0.02em] text-input-outline tablet:block">Made for the everyday journey.</span>
      </aside>

      <div className="min-w-0">
        <m.article id="about" className="story-section relative flex min-h-[340px] scroll-mt-3 flex-col items-start justify-center border-b border-divider px-2 py-[35px] first:pt-[30px] last:border-b-0 tablet:min-h-[360px] tablet:scroll-mt-2.5 tablet:px-0 tablet:py-[42px] tablet:first:pt-2" initial={reveal} whileInView={{ y: 0 }} transition={{ duration: 0.45 }} viewport={{ amount: 0.3 }}>
          <span className="mb-[18px] grid size-12 place-items-center rounded-2xl bg-selected-item text-primary"><MapPinned size={25} strokeWidth={1.5} aria-hidden="true" /></span>
          <span className="eyebrow text-[10px]">About Hitch Hiker</span>
          <h2 className="mt-3.5 text-[clamp(29px,7vw,36px)] leading-[1.14] font-semibold tracking-[-0.05em] tablet:text-[31px] desktop:text-[clamp(29px,3vw,38px)]">A little less guessing.<br />A little more going.</h2>
          <p className="mt-[18px] max-w-[480px] text-base leading-[1.75] tracking-[-0.01em] text-secondary-text tablet:mt-5 tablet:max-w-[410px]">Finding your way across Abuja should feel familiar. Hitch Hiker brings public transport routes, estimated fares, and boarding points into one place.</p>
          <div className="mt-[23px] inline-flex items-center gap-2 text-[10px] leading-normal text-secondary-text"><span className="size-1.5 shrink-0 rounded-full bg-primary" />OpenStreetMap + local stop and route data</div>
        </m.article>

        <m.article id="register" className="story-section relative flex min-h-[340px] scroll-mt-3 flex-col items-start justify-center border-b border-divider px-2 py-[35px] first:pt-[30px] last:border-b-0 tablet:min-h-[360px] tablet:scroll-mt-2.5 tablet:px-0 tablet:py-[42px] tablet:first:pt-2" initial={reveal} whileInView={{ y: 0 }} transition={{ duration: 0.45 }} viewport={{ amount: 0.3 }}>
          <span className="mb-[18px] grid size-12 place-items-center rounded-2xl bg-accent-warm-soft text-accent-warm"><Bookmark size={25} strokeWidth={1.5} aria-hidden="true" /></span>
          <span className="eyebrow text-[10px]">Your everyday routes</span>
          <h2 className="mt-3.5 text-[clamp(29px,7vw,36px)] leading-[1.14] font-semibold tracking-[-0.05em] tablet:text-[31px] desktop:text-[clamp(29px,3vw,38px)]">Some journeys<br />are worth keeping.</h2>
          <p className="mt-[18px] max-w-[480px] text-base leading-[1.75] tracking-[-0.01em] text-secondary-text tablet:mt-5 tablet:max-w-[410px]">The commute. The weekend visit. The way back home. Create an account to save your trips and pick up where you left off.</p>
          <button className="mt-3.5 inline-flex min-h-11 items-center gap-5 text-sm font-semibold text-primary underline-offset-5 hover:underline" onClick={() => onOpenFeature("signup")}>
            Create an account <ArrowRight size={19} aria-hidden="true" />
          </button>
        </m.article>

        <m.article id="contribute" className="story-section relative flex min-h-[340px] scroll-mt-3 flex-col items-start justify-center border-b border-divider px-2 py-[35px] first:pt-[30px] last:border-b-0 tablet:min-h-[360px] tablet:scroll-mt-2.5 tablet:px-0 tablet:py-[42px] tablet:first:pt-2" initial={reveal} whileInView={{ y: 0 }} transition={{ duration: 0.45 }} viewport={{ amount: 0.3 }}>
          <span className="mb-[18px] grid size-12 place-items-center rounded-2xl bg-accent-teal-soft text-accent-teal"><UsersRound size={25} strokeWidth={1.5} aria-hidden="true" /></span>
          <span className="eyebrow text-[10px]">Built with the city</span>
          <h2 className="mt-3.5 text-[clamp(29px,7vw,36px)] leading-[1.14] font-semibold tracking-[-0.05em] tablet:text-[31px] desktop:text-[clamp(29px,3vw,38px)]">You know a way.<br />Help someone find it.</h2>
          <p className="mt-[18px] max-w-[480px] text-base leading-[1.75] tracking-[-0.01em] text-secondary-text tablet:mt-5 tablet:max-w-[410px]">A new stop? A route that’s changed? Share what you know and help make the next person’s journey a little easier.</p>
          <button className="mt-3.5 inline-flex min-h-11 items-center gap-5 text-sm font-semibold text-primary underline-offset-5 hover:underline" onClick={() => onOpenFeature("contribute")}>
            Suggest an update <ArrowUpRight size={19} aria-hidden="true" />
          </button>
        </m.article>
      </div>
    </section>
  );
};

export default GettingAround;
