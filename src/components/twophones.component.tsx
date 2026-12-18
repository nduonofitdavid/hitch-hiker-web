import firstPhone from "../assets/images/home-arrival.png";
import secondPhone from "../assets/images/journey-price-clean.png";

const TwoPhones = () => {
  return (
    <div className="relative mx-auto h-[430px] w-full max-w-[370px] sm:h-[480px] sm:max-w-[410px] lg:h-[590px] lg:max-w-[550px]">
      {/* First phone - foreground */}
      <img
        src={firstPhone}
        alt="Hitch Hiker journey planning interface"
        draggable={false}
        className="absolute left-[1%] top-[8%] z-10 h-[88%] w-[64%] object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.45)] select-none transition-transform duration-500"
      />

      {/* Second phone - background */}
      <img
        src={secondPhone}
        alt="Hitch Hiker route and fare interface"
        draggable={false}
        className="absolute left-[34%] top-0 z-0 h-[86%] w-[62%] object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.45)] select-none transition-transform duration-500"
      />
    </div>
  );
};

export default TwoPhones;
