import { BusFront } from "lucide-react";

const districts = [
  "Kubwa", "Gwarinpa", "Jahi", "Katampe", "Kado", "Mabushi", "Maitama", "Wuse", "Utako",
  "Jabi", "Wuye", "Area 1", "Garki", "Asokoro", "Durumi", "Dakibiyu", "Kukwaba", "Karmajiji",
];

const DistrictMarquee = () => (
  <div data-nav-theme="dark" className="overflow-clip bg-midnight py-[22px] text-white">
    <div className="landing-marquee flex w-max">
      {/* The second copy makes the loop seamless */}
      {[false, true].map((isCopy) => (
        <ul key={String(isCopy)} className="flex" aria-label="Abuja districts covered" aria-hidden={isCopy}>
          {districts.map((district) => (
            <li
              key={district}
              className="inline-flex items-center gap-7 pr-7 font-heading text-[17px] leading-[1.21] min-[521px]:text-[22px] min-[521px]:leading-[1.21] font-medium whitespace-nowrap"
            >
              {district}
              <BusFront size={22} className="text-[#7FA3F5]" aria-hidden="true" />
            </li>
          ))}
        </ul>
      ))}
    </div>
  </div>
);

export default DistrictMarquee;
