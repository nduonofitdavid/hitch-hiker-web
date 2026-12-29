import { ArrowRight } from "lucide-react";

import type { Feature } from "./featureDialog";
import Cityscape from "./cityscape";
import Padi from "../brand/padi";

const Closing = ({ onOpenFeature }: { onOpenFeature: (feature: Feature) => void }) => (
  <section
    aria-labelledby="closing-heading"
    data-nav-theme="light"
    className="relative overflow-clip bg-white px-8 pt-12 min-[521px]:pt-[120px] text-midnight"
  >
    <div className="landing-container relative z-1 flex flex-col items-center gap-7 text-center">
      <div className="pt-6">
        <Padi eyes="happy" width={120} />
      </div>
      <h2
        id="closing-heading"
        className="max-w-[860px] font-heading text-[34px] leading-[1.1] min-[521px]:text-[clamp(44px,6vw,80px)] min-[521px]:leading-[1.02] font-semibold tracking-[-0.035em]"
      >
        The city is yours. Find your way through it.
      </h2>
      <button
        type="button"
        onClick={() => onOpenFeature("planner")}
        className="landing-button gap-3 bg-hitch px-8 py-[18px] text-[17px] leading-[1.21] text-white focus-visible:outline-hitch"
      >
        Let’s plan a trip
        <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
      </button>
    </div>

    <Cityscape
      variant="line"
      alt="Line illustration of Abuja’s skyline with the National Mosque, Aso Rock and a bus stop, with trains, buses and taxis moving past"
      className="mt-2 min-w-[1100px]"
    >
      <div className="absolute bottom-[1.5%] left-1/2 z-3 flex -translate-x-1/2 items-end gap-2">
        <Padi pose="back" width={52} />
        <Padi pose="back" tone="green" gear="suitcase" width={52} />
        <Padi pose="back" tone="cream" gear="backpack" width={52} />
        <Padi pose="back" tone="sky" gear="hausa" width={52} />
      </div>
    </Cityscape>
  </section>
);

export default Closing;
