import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router";

import type { Feature } from "./featureDialog";
import LogoMark from "../brand/logoMark";

const linkClass =
  "text-left text-[15px] leading-[1.21] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

const FooterColumn = ({ title, children }: { title: string; children: ReactNode }) => (
  <nav aria-label={title} className="flex min-w-[130px] flex-col items-start gap-3.5">
    <span className="text-[13px] leading-[1.21] font-semibold tracking-[.12em] text-white/60 uppercase">{title}</span>
    {children}
  </nav>
);

const ExternalLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a className={linkClass} href={href} target="_blank" rel="noreferrer">
    {children}
    <span className="sr-only"> (opens in a new tab)</span>
  </a>
);

const Footer = ({ onOpenFeature }: { onOpenFeature: (feature: Feature) => void }) => (
  <footer
    data-nav-theme="dark"
    className="overflow-hidden rounded-t-[32px] bg-midnight px-8 pt-[72px] min-[521px]:rounded-t-[44px] min-[521px]:pt-24 pb-[max(36px,env(safe-area-inset-bottom))] font-body text-white"
  >
    <div className="landing-container flex flex-col gap-[72px]">
      <a href="#top" aria-label="Hitch Hiker, back to top" className="flex items-center gap-[clamp(14px,2.2vw,30px)]">
        <LogoMark className="block h-auto w-[clamp(64px,8.4vw,124px)] shrink-0" />
        <span className="font-heading text-[clamp(46px,7.4vw,112px)] leading-[.95] font-semibold tracking-[-0.045em] whitespace-nowrap">
          Hitch Hiker
        </span>
      </a>

      <div className="flex flex-wrap justify-between gap-12">
        <div className="flex max-w-[400px] flex-col gap-[22px]">
          <p className="font-heading text-lg leading-[1.35] min-[521px]:text-2xl min-[521px]:leading-[1.35] font-medium tracking-[-0.015em]">
            Step by step public transport directions for Nigerian cities.
            Starting in Abuja.
          </p>
          <button
            type="button"
            onClick={() => onOpenFeature("planner")}
            className="landing-button gap-2 self-start bg-white px-6 py-3.5 text-[15px] leading-[1.21] text-midnight focus-visible:outline-white"
          >
            Open app
            <ArrowRight size={16} strokeWidth={2.4} className="text-hitch" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap gap-14">
          <FooterColumn title="Product">
            <a className={linkClass} href="/#how">How it works</a>
            <a className={linkClass} href="/#coverage">Coverage</a>
            <a className={linkClass} href="/#faq">FAQ</a>
          </FooterColumn>
          <FooterColumn title="Get involved">
            <a className={linkClass} href="/#contribute">Contribute</a>
            <button type="button" className={linkClass} onClick={() => onOpenFeature("signup")}>Create an account</button>
          </FooterColumn>
          <FooterColumn title="Project">
            <ExternalLink href="https://github.com/nduonofitdavid/hitch-hiker-web">GitHub</ExternalLink>
            <ExternalLink href="https://www.openstreetmap.org/copyright">OpenStreetMap</ExternalLink>
          </FooterColumn>
          <FooterColumn title="Legal">
            <Link className={linkClass} to="/privacy">Privacy Policy</Link>
            <Link className={linkClass} to="/terms">Terms of Service</Link>
          </FooterColumn>
        </div>
      </div>

      <div className="flex flex-wrap justify-between gap-4 border-t border-white/12 pt-7 text-sm leading-[1.21] text-white/60">
        <span>© 2026 Hitch Hiker</span>
        <span>Made for the everyday journey. Abuja, Nigeria.</span>
      </div>
    </div>
  </footer>
);

export default Footer;
