import type { CSSProperties, ReactNode } from "react";
import { ArrowLeftRight, BusFront, Check, Flag } from "lucide-react";

import Padi from "../brand/padi";

const WalkIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="13" cy="4" r="1.6" />
    <path d="M9 20.5l2.2-5.2 2.8 2.4v3M11.2 15.3l1-6.3 3 3 2.8.8M12.2 9l-3.4 1.6-.8 3" />
  </svg>
);

const green = { tint: "#E3F5EB", accent: "var(--color-leaf)" };
const blue = { tint: "var(--color-tint)", accent: "var(--color-hitch)" };
const stages = [
  { label: "Walk", icon: <WalkIcon />, ...green },
  { label: "Board", icon: <BusFront size={28} />, ...blue },
  { label: "Change", icon: <ArrowLeftRight size={28} />, ...blue },
  { label: "Get off", icon: <Flag size={28} />, ...green },
];

const FieldsArt = () => (
  <>
    <div className="flex w-[216px] shrink-0 flex-col gap-2.5">
      {[["From", "Kubwa"], ["To", "Area 1"]].map(([label, value]) => (
        <div key={label} className="flex flex-col gap-0.5 rounded-2xl bg-tint px-4 py-3 text-base leading-[1.35] font-semibold">
          <span className="text-[13px] font-medium text-midnight/65">{label}</span>
          {value}
        </div>
      ))}
    </div>
    <Padi pose="phone" eyes="look" motion="read" width={62} />
  </>
);

// Each tile lights up in turn, two seconds apart.
const StagesArt = () => (
  <div className="grid w-full grid-cols-4 gap-2.5">
    {stages.map(({ label, icon, tint, accent }, index) => (
      <div
        key={label}
        className="journey-tile flex h-[136px] flex-col items-center justify-between rounded-[20px] bg-(--tile-tint) px-1 py-4 text-sm leading-[1.21] font-semibold"
        style={{ "--tile-tint": tint, "--tile-accent": accent, animationDelay: `${index * 2}s` } as CSSProperties}
      >
        <span className="journey-tile-icon text-(--tile-accent)" style={{ animationDelay: `${index * 2}s` }}>{icon}</span>
        {label}
      </div>
    ))}
  </div>
);

const FareArt = () => (
  <>
    <div className="flex flex-1 flex-col gap-3 rounded-[18px] border border-midnight/12 bg-white px-4 py-3.5 text-sm leading-[1.21] shadow-[0_12px_32px_rgba(10,18,48,.08)]">
      <div className="flex items-center gap-2.5">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" strokeLinecap="round">
          <circle cx="12" cy="12" r="10" className="stroke-hitch" strokeWidth="2" />
          <path d="M12 12V6" className="journey-clock-hand stroke-midnight" strokeWidth="2.2" />
          <path d="M12 12H16" className="stroke-midnight" strokeWidth="2.2" />
        </svg>
        <span className="font-semibold">Estimated time</span>
        <span className="ml-auto text-midnight/60">per stage</span>
      </div>
      <div className="flex items-center gap-2.5">
        <span className="journey-coin grid size-[26px] place-items-center rounded-full bg-hitch font-bold text-white">₦</span>
        <span className="font-semibold">Fare</span>
        <span className="ml-auto text-midnight/60">per stage</span>
      </div>
      <div className="flex items-center gap-2 border-t border-midnight/12 pt-3 font-semibold">
        <span className="journey-tick grid size-[18px] place-items-center rounded-full bg-leaf text-white">
          <Check size={11} strokeWidth={3.5} />
        </span>
        Total before you go
      </div>
    </div>
    <Padi tone="green" eyes="happy" width={62} />
  </>
);

const steps: { title: string; description: string; art: ReactNode }[] = [
  {
    title: "Enter your start and destination",
    description: "Type where you are and where you want to go, or use your location. Choose transit or car.",
    art: <FieldsArt />,
  },
  {
    title: "Get a step by step journey plan",
    description: "Each stage is laid out in order: where to walk, where to board, where to change and where to get off.",
    art: <StagesArt />,
  },
  {
    title: "Know the time and fare",
    description: "Every stage comes with an estimated time and fare, so you know what the trip costs before you leave.",
    art: <FareArt />,
  },
];

const HowItWorks = () => (
  <section
    id="how"
    aria-labelledby="how-heading"
    data-nav-theme="light"
    className="bg-white px-8 py-[120px] text-midnight"
  >
    <div className="landing-container flex flex-col gap-[88px]">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 id="how-heading" className="landing-heading max-w-[640px] text-balance">
          From where you are to where you’re going.
        </h2>
        <p className="max-w-[420px] text-[15px] leading-[1.55] text-midnight/75 min-[521px]:text-lg min-[521px]:leading-[1.55]">
          Getting around by public transport often means piecing together
          stops, transfers and fares yourself. Hitch Hiker turns it into one
          clear plan.
        </p>
      </div>

      {/* The steps alternate sides once there is room */}
      <ol className="flex flex-col gap-20 min-[701px]:gap-14">
        {steps.map((step) => (
          <li
            key={step.title}
            className="flex w-full flex-col gap-7 min-[701px]:max-w-[368px] min-[701px]:even:self-end desktop:max-w-[420px] desktop:gap-8"
          >
            <div data-reveal="on" className="flex items-end gap-4" aria-hidden="true">{step.art}</div>
            <div className="flex flex-col gap-2.5">
              <h3 className="font-heading text-[19px] leading-[1.25] font-semibold tracking-[-0.02em] min-[521px]:text-2xl min-[521px]:leading-[1.25] desktop:text-[26px] desktop:leading-[1.25]">
                {step.title}
              </h3>
              <p className="text-[15px] leading-[1.6] text-midnight/75 min-[521px]:text-base min-[521px]:leading-[1.6] desktop:text-[17px] desktop:leading-[1.6]">
                {step.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export default HowItWorks;
