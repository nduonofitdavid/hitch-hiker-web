import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router";
import { ArrowRight } from "lucide-react";

import type { Feature } from "./featureDialog";
import useAuth from "../hooks/useAuth";
import LogoMark from "../brand/logoMark";
import ProfileMenu from "./profileMenu";

type Theme = "dark" | "light";

// Roughly the middle of the bar.
const NAV_SAMPLE_Y = 50;

const navLinks = [
  { label: "How it works", href: "/#how" },
  { label: "Coverage", href: "/#coverage" },
  { label: "FAQ", href: "/#faq" },
] as const;

const tones: Record<Theme, { text: string; top: string; scrolled: string; button: string }> = {
  dark: {
    text: "text-white",
    top: "border-white/40",
    scrolled: "border-white/22 bg-midnight/35",
    button: "bg-white text-midnight",
  },
  light: {
    text: "text-midnight",
    top: "border-midnight/12",
    scrolled: "border-midnight/12 bg-white/62",
    button: "bg-hitch text-white",
  },
};

const Nav = ({ onOpenFeature }: { onOpenFeature: (feature: Feature) => void }) => {
  const { user, isLoading } = useAuth();
  const { pathname } = useLocation();
  const headerRef = useRef<HTMLElement>(null);
  const [theme, setTheme] = useState<Theme>("dark");
  const [isScrolled, setIsScrolled] = useState(false);
  const tone = tones[theme];

  useEffect(() => {
    let frame = 0;

    // Reads the colour of whatever section is currently behind the bar, or the
    // app theme on pages that don't mark their sections.
    const sampleTheme = () => {
      let next: Theme = document.documentElement.dataset.theme === "light" ? "light" : "dark";

      for (const element of document.elementsFromPoint(window.innerWidth / 2, NAV_SAMPLE_Y)) {
        if (headerRef.current?.contains(element)) continue;

        const themed = element.closest<HTMLElement>("[data-nav-theme]");
        if (themed) {
          next = themed.dataset.navTheme === "light" ? "light" : "dark";
          break;
        }
      }

      setTheme(next);
      setIsScrolled(window.scrollY > 24);
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(sampleTheme);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("load", onScroll);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("load", onScroll);
    };
  }, [pathname]);

  return (
    <header
      ref={headerRef}
      className="pointer-events-none fixed inset-x-0 top-[max(16px,env(safe-area-inset-top))] z-50 flex justify-center px-4 font-body"
    >
      <a
        className="pointer-events-auto absolute top-3 left-4 z-[60] -translate-y-[250%] rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black focus:translate-y-0"
        href="#main-content"
      >
        Skip to content
      </a>

      <div
        className={`pointer-events-auto flex min-h-[68px] w-full max-w-[1240px] items-center justify-between gap-5 rounded-full border py-2.5 pr-3 pl-6 transition-[background-color,border-color,color,box-shadow] duration-350 ${tone.text} ${
          isScrolled
            ? `shadow-[0_12px_40px_rgba(10,18,48,.18)] backdrop-blur-[18px] backdrop-saturate-160 ${tone.scrolled}`
            : tone.top
        }`}
      >
        <NavLink to="/" aria-label="Hitch Hiker home" className="flex items-center gap-3">
          <LogoMark className="h-[27px] w-[38px] shrink-0" />
          <span className="font-heading text-[21px] leading-[1.21] font-semibold tracking-[-0.02em] whitespace-nowrap">
            Hitch Hiker
          </span>
        </NavLink>

        <nav className="hidden gap-6 min-[861px]:flex" aria-label="Main navigation">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="border-b-2 border-transparent px-1.5 py-2.5 text-[15px] leading-[1.21] font-medium hover:border-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {user ? (
          <ProfileMenu />
        ) : (
          <button
            type="button"
            onClick={() => onOpenFeature("signin")}
            disabled={isLoading}
            className={`landing-button gap-2 px-[22px] py-[13px] text-[15px] leading-[1.21] whitespace-nowrap disabled:cursor-wait disabled:opacity-60 ${tone.button}`}
          >
            {isLoading ? "Loading…" : "Open app"}
            <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
          </button>
        )}
      </div>
    </header>
  );
};

export default Nav;
