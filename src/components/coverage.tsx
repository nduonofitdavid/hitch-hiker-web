import { Check } from "lucide-react";

import coverageMap from "../assets/images/landing/coverage-map.webp";
import Padi from "../brand/padi";

const Coverage = () => (
  <section
    aria-labelledby="coverage-heading"
    data-nav-theme="dark"
    className="bg-hitch px-8 pt-[120px] pb-[164px] text-white"
  >
    <div data-sink="" className="landing-container grid origin-[50%_40%] grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] items-center gap-16">
      <div className="flex flex-col gap-6">
        <span className="text-xs leading-[1.21] font-bold min-[521px]:text-[15px] min-[521px]:leading-[1.21] tracking-[.1em] text-white/90 uppercase">Coverage</span>
        <h2 id="coverage-heading" className="landing-heading">
          Starting in Abuja.
        </h2>
        <p className="max-w-[500px] text-[15px] leading-[1.6] min-[521px]:text-[19px] min-[521px]:leading-[1.6] text-white/90">
          Every city has its own transport network. Hitch Hiker’s first
          coverage is Abuja, from Kubwa to Asokoro, with more Nigerian cities
          to follow as reliable transport information is collected and
          reviewed.
        </p>
        <ul className="flex flex-wrap gap-3 text-[15px] leading-[1.21] font-semibold">
          <li className="inline-flex items-center gap-2.5 rounded-full bg-white px-[18px] py-3 text-midnight">
            <Check size={17} strokeWidth={3} className="text-leaf" aria-hidden="true" />
            Abuja, FCT: live
          </li>
          <li className="inline-flex items-center rounded-full border-2 border-white/70 px-[18px] py-2.5">
            More cities: coming
          </li>
        </ul>
      </div>

      {/* Once the columns stack, the margin leaves room for Padi above the map */}
      <figure className="relative max-[967px]:mt-[130px]">
        <div className="overflow-hidden rounded-[36px] border-6 border-white bg-white shadow-[0_30px_70px_rgba(10,18,48,.35)]">
          <img
            src={coverageMap}
            alt="Map of Abuja showing Hitch Hiker stops across the city"
            loading="lazy"
            decoding="async"
            className="block h-[440px] w-full object-cover"
          />
        </div>
        <span className="absolute top-[18px] left-6 rounded-sm bg-white/80 px-[5px] text-[9px] leading-[14px] text-[#333A4D]">© OpenStreetMap contributors</span>
        <figcaption className="absolute bottom-6 left-6 rounded-[14px] bg-midnight px-4 py-2.5 text-sm leading-[1.21] font-semibold">
          Current coverage: Abuja, FCT
        </figcaption>
        <div className="absolute -top-[156px] right-10">
          <Padi pose="map" eyes="down" tone="white" width={150} />
        </div>
      </figure>
    </div>
  </section>
);

export default Coverage;
