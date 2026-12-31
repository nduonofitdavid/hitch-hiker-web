import { useEffect, useLayoutEffect, type ReactNode } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { Link } from "react-router";

import type { Feature } from "./featureDialog";
import Footer from "./footer";
import Padi, { type PadiProps } from "../brand/padi";
import { contactEmail, legalUpdated } from "../common/legal";

export type LegalSection = { id: string; title: string; body: ReactNode };

type LegalPageProps = {
  title: string;
  intro: string;
  /** Stands on the edge of the page, below the introduction. */
  padis: PadiProps[];
  /** The short version, shown before the full text. */
  summary: { padi: PadiProps; title: string; text: string }[];
  sections: LegalSection[];
  other: { to: string; label: string };
  onOpenFeature: (feature: Feature) => void;
};

const linkFocus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hitch";

const LegalPage = ({ title, intro, padis, summary, sections, other, onOpenFeature }: LegalPageProps) => {
  useLayoutEffect(() => {
    const target = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
    if (target) target.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [title]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${title} — Hitch Hiker`;
    return () => { document.title = previousTitle; };
  }, [title]);

  return (
    <>
      <main id="main-content" className="bg-white font-body text-midnight">
        <section id="top" aria-labelledby="legal-heading" data-nav-theme="dark" className="bg-hitch px-8 pt-[140px] text-white min-[521px]:pt-[170px]">
          <div className="mx-auto flex max-w-[880px] flex-col items-center gap-6 text-center">
            <h1 id="legal-heading" className="font-heading text-[40px] leading-[1.02] font-semibold tracking-[-0.035em] min-[521px]:text-[clamp(46px,6.4vw,84px)] min-[521px]:leading-[1.02]">
              {title}
            </h1>
            <p className="max-w-[640px] text-[15px] leading-[1.55] text-white/90 min-[521px]:text-xl min-[521px]:leading-[1.55]">{intro}</p>
            <p className="text-sm leading-[1.21] text-white/85">
              Last updated <time dateTime={legalUpdated.iso}>{legalUpdated.label}</time>
            </p>
          </div>
          <div className="mt-10 flex items-end justify-center gap-3 pb-8 min-[521px]:pb-11" aria-hidden="true">
            {padis.map((padi, index) => <Padi key={index} {...padi} />)}
          </div>
        </section>

        <div data-nav-theme="light" className="relative -mt-8 rounded-t-[32px] bg-white px-8 pt-14 pb-[72px] min-[521px]:-mt-11 min-[521px]:rounded-t-[44px] min-[521px]:pt-20 min-[521px]:pb-[120px]">
          <div className="landing-container">
            <section aria-labelledby="summary-heading">
              <h2 id="summary-heading" className="landing-heading">The short version.</h2>
              <ul className="mt-8 grid gap-4 min-[861px]:grid-cols-3">
                {summary.map((item) => (
                  <li key={item.title} className="flex flex-col rounded-[28px] bg-tint p-7">
                    <div className="flex h-[76px] items-end" aria-hidden="true"><Padi {...item.padi} /></div>
                    <h3 className="mt-5 font-heading text-xl leading-[1.25] font-semibold tracking-[-0.015em]">{item.title}</h3>
                    <p className="mt-2 text-[15px] leading-[1.6] text-midnight/80">{item.text}</p>
                  </li>
                ))}
              </ul>
            </section>

            <div className="mt-16 grid items-start gap-12 min-[861px]:mt-24 min-[861px]:grid-cols-[260px_minmax(0,1fr)] min-[861px]:gap-20">
              <nav aria-label="On this page" className="rounded-[20px] border border-midnight/16 p-6 min-[861px]:sticky min-[861px]:top-[108px] min-[861px]:max-h-[calc(100dvh-132px)] min-[861px]:overflow-y-auto">
                <p className="text-[15px] font-semibold">On this page</p>
                <ul className="mt-3 flex flex-col">
                  {sections.map((section) => (
                    <li key={section.id}>
                      <a href={`#${section.id}`} className={`block py-1.5 text-[15px] leading-[1.4] text-midnight/80 underline-offset-4 hover:text-hitch hover:underline ${linkFocus}`}>{section.title}</a>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="legal-text max-w-[720px]">
                {sections.map((section) => (
                  <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="scroll-mt-28">
                    <h2 id={`${section.id}-title`}>{section.title}</h2>
                    {section.body}
                  </section>
                ))}
              </div>
            </div>

            <section aria-labelledby="questions-heading" className="mt-20 flex flex-col items-start gap-8 rounded-[32px] bg-tint p-8 min-[861px]:flex-row min-[861px]:items-center min-[861px]:p-12">
              <div className="shrink-0" aria-hidden="true"><Padi pose="wave" eyes="happy" width={110} /></div>
              <div className="min-w-0">
                <h2 id="questions-heading" className="font-heading text-[28px] leading-[1.1] font-semibold tracking-[-0.03em] min-[521px]:text-4xl">Something unclear? Ask us.</h2>
                <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4">
                  <a href={`mailto:${contactEmail}`} className="landing-button max-w-full gap-2.5 bg-hitch px-6 py-3.5 text-[15px] leading-[1.21] text-white focus-visible:outline-hitch">
                    <Mail size={17} className="shrink-0" aria-hidden="true" />
                    <span className="min-w-0 break-all">{contactEmail}</span>
                  </a>
                  <Link to={other.to} className={`inline-flex items-center gap-2 text-[15px] font-semibold text-hitch underline-offset-4 hover:underline ${linkFocus}`}>
                    {other.label}
                    <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <div data-nav-theme="light" className="-mt-px bg-white">
        <Footer onOpenFeature={onOpenFeature} />
      </div>
    </>
  );
};

export default LegalPage;
