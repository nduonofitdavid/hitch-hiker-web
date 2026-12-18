import { useState, useEffect } from "react";
import { NavLink } from "react-router";
import { assets } from "../assets/assets";
import type { Feature } from "./featureDialog";
import useAuth from "../hooks/useAuth";
import ProfileMenu from "./profileMenu";

const Nav = ({ onOpenFeature }: { onOpenFeature: (feature: Feature) => void }) => {
  const { user, isLoading } = useAuth();
  const [showNavColor, setShowNavColor] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowNavColor(window.scrollY > 10);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-150 ${showNavColor ? "border-divider bg-page/95 backdrop-blur-lg" : "border-transparent"}`}>
      <a className="fixed top-3 left-3 z-60 -translate-y-[150%] rounded-md bg-action px-5 py-3 text-white focus:translate-y-0" href="#main-content">Skip to content</a>
      <div className="page-container flex min-h-[76px] items-center gap-5 tablet:min-h-[70px] tablet:gap-11">
        
        <NavLink className="inline-flex items-center gap-[9px] text-[22px] font-bold tracking-[-1px] whitespace-nowrap tablet:gap-[11px] tablet:text-2xl" to="/" aria-label="Hitch Hiker home">
          <img className="brand-mark h-auto w-[31px] tablet:w-[37px]" src={assets.logoPlain} alt="" width="44" height="32" />
          <span>Hitch Hiker</span>
        </NavLink>

        <nav className="ml-auto hidden gap-8 text-sm text-secondary-text tablet:flex" aria-label="Main navigation">
          <a className="inline-flex min-h-11 items-center underline-offset-5 hover:text-primary hover:underline" href="/#about">About</a>
          <a className="inline-flex min-h-11 items-center underline-offset-5 hover:text-primary hover:underline" href="/#contribute">Contribute</a>
        </nav>

        {user ? <ProfileMenu /> : <button className="ml-auto inline-flex min-h-11 items-center justify-center rounded-[7px] bg-action px-[18px] py-2.5 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-action-hover disabled:cursor-wait disabled:opacity-60 tablet:ml-0 tablet:px-6 tablet:text-sm" onClick={() => onOpenFeature("signin")} disabled={isLoading}>
          {isLoading ? "Loading…" : "Sign in"}
        </button>}
      </div>
    </header>
  );
};

export default Nav;
