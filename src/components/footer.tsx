import type { Feature } from "./featureDialog";

const Footer = ({ onOpenFeature }: { onOpenFeature: (feature: Feature) => void }) => {
  return (
    <footer className="page-container flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-divider pt-4 pb-[25px] text-xs text-secondary-text tablet:flex-nowrap tablet:justify-start tablet:gap-8 tablet:pt-[18px] tablet:pb-8">
      <span className="mb-[5px] basis-full text-[11px] tablet:mr-auto tablet:mb-0 tablet:basis-auto tablet:text-xs">Made for the everyday journey.</span>
      <nav className="flex gap-[25px] tablet:gap-7" aria-label="Footer navigation">
        <a
          className="inline-flex min-h-11 items-center underline-offset-5 hover:text-primary hover:underline"
          href="https://github.com/nduonofitdavid/hitch-hiker-web"
          target="_blank"
          rel="noreferrer"
        >
          GitHub<span className="sr-only"> (opens in a new tab)</span>
        </a>
        <a
          className="inline-flex min-h-11 items-center underline-offset-5 hover:text-primary hover:underline"
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
        >
          OpenStreetMap<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </nav>
      <button className="inline-flex min-h-11 items-center underline-offset-5 hover:text-primary hover:underline" onClick={() => onOpenFeature("privacy")}>Privacy</button>
    </footer>
  );
};

export default Footer;
