import { Link } from "react-router";
import { ArrowRight, MapPinPlusInside, Route, ShieldCheck } from "lucide-react";

import type { Feature } from "./featureDialog";
import Padi from "../brand/padi";
import useAuth from "../hooks/useAuth";

const steps = [
  {
    Icon: MapPinPlusInside,
    color: "text-[#5BD398]",
    title: "Share what you know",
    description: "Stops, routes, fares or corrections from your own journeys.",
  },
  {
    Icon: ShieldCheck,
    color: "text-[#8FB0FF]",
    title: "It gets reviewed",
    description: "We review contributions as they come in.",
  },
  {
    Icon: Route,
    color: "text-[#5BD398]",
    title: "Journeys get clearer",
    description: "Everyone in your city gets better directions.",
  },
] as const;

const buttonClass = "landing-button mt-2 gap-2.5 bg-hitch px-[26px] py-4 text-base leading-[1.21] font-bold text-white";

const LandingContribute = ({ onOpenFeature }: { onOpenFeature: (feature: Feature) => void }) => {
  const { user } = useAuth();
  const arrow = <ArrowRight size={16} strokeWidth={2.6} aria-hidden="true" />;

  return (
    <section
      id="contribute"
      aria-labelledby="contribute-heading"
      data-nav-theme="dark"
      className="rounded-t-[32px] bg-midnight px-8 pt-[120px] pb-[164px] min-[521px]:rounded-t-[44px] text-white"
    >
      <div className="landing-container flex flex-col gap-[52px] min-[641px]:gap-[72px] min-[901px]:gap-[88px]">
        <div className="flex flex-col-reverse items-start justify-between gap-7 min-[641px]:flex-row min-[641px]:items-end min-[641px]:gap-12">
          <div className="flex max-w-[560px] flex-col items-start gap-6">
            <h2 id="contribute-heading" className="landing-heading">
              You know how your city moves.
            </h2>
            <p className="text-[15px] leading-[1.6] text-white/80 min-[521px]:text-lg min-[521px]:leading-[1.6]">
              If you know the stops, routes and fares where you live, you can
              help others find their way.
            </p>
            {user ? (
              <Link to="/dashboard/contribute" className={buttonClass}>
                Start contributing
                {arrow}
              </Link>
            ) : (
              <button type="button" onClick={() => onOpenFeature("signup")} className={buttonClass}>
                Become a contributor
                {arrow}
              </button>
            )}
          </div>

          {/* A local gives a traveller directions */}
          <div className="flex shrink-0 items-end gap-6 [zoom:.72] min-[641px]:gap-9 min-[641px]:pr-6 min-[641px]:[zoom:1]" aria-hidden="true">
            <Padi tone="sky" eyes="look" gear="suitcase" motion="nod" width={84} />
            <Padi pose="guide" tone="green" gear="hausa" width={92} />
          </div>
        </div>

        <ol data-reveal="off" className="grid gap-8 min-[641px]:grid-cols-3 min-[901px]:gap-14">
          {steps.map(({ Icon, color, title, description }) => (
            <li key={title} className="flex gap-[18px] min-[641px]:flex-col min-[641px]:gap-5">
              <Icon strokeWidth={1.8} className={`size-[26px] shrink-0 min-[641px]:size-[30px] ${color}`} aria-hidden="true" />
              <div>
                <h3 className="font-heading text-[19px] leading-[1.2] font-semibold tracking-[-0.02em] min-[521px]:text-[22px]">{title}</h3>
                <p className="mt-1 text-[15px] leading-[1.55] text-white/72 min-[641px]:mt-2 min-[641px]:text-base min-[641px]:leading-[1.55]">{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default LandingContribute;
