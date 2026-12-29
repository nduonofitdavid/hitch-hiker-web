import { MapPin } from "lucide-react";

import type { Feature } from "./featureDialog";
import Cityscape from "./cityscape";
import Padi from "../brand/padi";
import TripSearch from "./tripSearch";

const Hero = ({ onOpenFeature }: { onOpenFeature: (feature: Feature) => void }) => (
  <section
    id="top"
    aria-labelledby="hero-heading"
    data-nav-theme="dark"
    className="relative overflow-clip bg-hitch px-8 pt-[150px] text-white"
  >
    <div className="relative z-2 mx-auto flex max-w-[880px] flex-col items-center gap-[26px] text-center">
      <span className="inline-flex items-center gap-2.5 rounded-full border border-white/45 py-2 pr-4 pl-3 text-sm leading-[1.21] font-semibold">
        <MapPin size={16} aria-hidden="true" />
        Now live in Abuja, FCT
      </span>

      <h1
        id="hero-heading"
        className="font-heading text-[40px] leading-[1.02] min-[521px]:text-[clamp(46px,6.4vw,84px)] min-[521px]:leading-[1.02] font-semibold tracking-[-0.035em]"
      >
        Find your way around Abuja.
      </h1>

      <p className="max-w-[640px] text-[15px] leading-[1.55] min-[521px]:text-xl min-[521px]:leading-[1.55] text-white/90">
        Tell us where you’re starting and where you’re going. You’ll get a step
        by step journey plan: where to walk, where to board, where to change
        and where to get off, with time and fare for each stage.
      </p>

      <TripSearch onOpenFeature={onOpenFeature} />

      <p className="text-[15px] leading-[1.21] min-[521px]:text-sm min-[521px]:leading-[1.21] text-white/85">
        Free to use. Built on transport data collected locally.
      </p>
    </div>

    <Cityscape
      variant="white"
      alt="Abuja’s skyline with the National Mosque, Aso Rock and a bus waiting at the stop, with trains, buses and taxis moving past"
      className="mt-9 min-w-[1000px]"
    >
      <div className="absolute bottom-[1.5%] left-[48.5%] z-3">
        <Padi pose="back" tone="white" gear="backpack" width={54} />
      </div>
    </Cityscape>
  </section>
);

export default Hero;
