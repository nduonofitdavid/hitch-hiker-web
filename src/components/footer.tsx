import { assets } from "../assets/assets";
import type { Feature } from "./featureDialog";

const linkClass =
  "inline-flex min-h-11 items-center text-sm text-white/60 transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

const Footer = ({
  onOpenFeature,
}: {
  onOpenFeature: (feature: Feature) => void;
}) => {
  return (
    <footer data-nav-theme="dark" className="bg-black text-white">
      <div
        className="
          mx-auto flex w-full max-w-[1200px] flex-col gap-6
          border-t border-white/10
          px-5 pb-[max(24px,env(safe-area-inset-bottom))] pt-10
          sm:px-8
          md:flex-row md:items-center md:justify-between md:gap-10
          lg:px-12
        "
      >
        <div>
          <div className="flex items-center gap-2">
            <img src={assets.logoPlainWhite} alt="hitch hiker logo" width={30} />
            <p className="text-base font-semibold tracking-[-0.02em]">
              Hitch Hiker
            </p>
          </div>
          <p className="mt-1 text-sm text-white/55">
            Made for the everyday journey.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="-my-2 flex flex-wrap items-center gap-x-7"
        >
          <a
            className={linkClass}
            href="https://github.com/nduonofitdavid/hitch-hiker-web"
            target="_blank"
            rel="noreferrer"
          >
            GitHub<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a
            className={linkClass}
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
          >
            OpenStreetMap<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <button
            type="button"
            className={linkClass}
            onClick={() => onOpenFeature("privacy")}
          >
            Privacy
          </button>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
