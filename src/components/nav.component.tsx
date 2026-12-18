import { useState, useEffect } from "react";
import { NavLink } from "react-router";
import { ArrowRight } from "lucide-react";

import { assets } from "../assets/assets";
import type { Feature } from "./featureDialog";
import useAuth from "../hooks/useAuth";
import ProfileMenu from "./profileMenu";

const Nav = ({
  onOpenFeature,
}: {
  onOpenFeature: (feature: Feature) => void;
}) => {
  const { user, isLoading } = useAuth();
  const [showNavColor, setShowNavColor] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowNavColor(window.scrollY > 10);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "About", href: "/#about" },
    { label: "Contribute", href: "/#contribute" },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-3 sm:px-6">
      <a
        className="fixed left-3 top-3 z-[60] -translate-y-[150%] rounded-md bg-action px-5 py-3 text-white focus:translate-y-0"
        href="#main-content"
      >
        Skip to content
      </a>

      <div
        className={`mx-auto flex min-h-[62px] w-full max-w-[1080px] items-center justify-between gap-4 border-[0.2px] rounded-[2px] px-4 backdrop-blur-xl transition-all duration-300 sm:min-h-[68px] sm:px-6 ${
          showNavColor
            ? "border-white/20 bg-black/75 shadow-[0_6px_24px_rgba(0,0,0,0.2)]"
            : "border-white/15 bg-black/30"
        }`}
      >
        {/* Brand */}
        <NavLink
          className="flex shrink-0 items-center gap-2 text-base font-bold uppercase tracking-wide text-white sm:text-[17px]"
          to="/"
          aria-label="Hitch Hiker home"
        >
          <img
            className="h-auto w-[32px] sm:w-[36px]"
            src={assets.logoPlain}
            alt=""
            width="44"
            height="32"
          />
          <span className="whitespace-nowrap">Hitch Hiker</span>
        </NavLink>

        {/* Navigation */}
        <nav
          className="hidden flex-1 items-center justify-center gap-7 text-[11px] font-semibold uppercase tracking-wide text-white/85 sm:gap-9 md:flex"
          aria-label="Main navigation"
        >
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="inline-flex min-h-10 items-center whitespace-nowrap transition-colors duration-200 hover:text-white hover:underline hover:underline-offset-6"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* App Access */}
        <div className="ml-auto flex shrink-0 items-center">
          {user ? (
            <ProfileMenu />
          ) : (
            <button
              className="group inline-flex min-h-[38px] items-center justify-center gap-2 rounded-[2px] bg-action px-3.5 text-[11px] font-semibold uppercase tracking-wide text-white transition-colors duration-200 hover:bg-action-hover disabled:cursor-wait disabled:opacity-60 sm:min-h-[42px] sm:px-4"
              onClick={() => onOpenFeature("signin")}
              disabled={isLoading}
            >
              <span>{isLoading ? "Loading..." : "Open App"}</span>
              <ArrowRight
                size={16}
                strokeWidth={1.8}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Nav;
