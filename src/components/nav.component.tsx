import { useEffect, useId, useRef, useState } from "react";
import { NavLink } from "react-router";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { assets } from "../assets/assets";
import type { Feature } from "./featureDialog";
import useAuth from "../hooks/useAuth";
import ProfileMenu from "./profileMenu";

type Theme = "dark" | "light";

const NAV_SAMPLE_Y = 32;

const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/#about" },
  { label: "Contribute", href: "/#contribute" },
] as const;

const tones: Record<
  Theme,
  {
    text: string;
    link: string;
    surface: string;
    solid: string;
    button: string;
    logo: string;
  }
> = {
  dark: {
    text: "text-white",
    link: "text-white/65 hover:text-white",
    surface: "border-white/10 bg-black/75 backdrop-blur-lg",
    solid: "border-white/10 bg-black",
    button: "bg-white text-black hover:bg-white/85",
    logo: "",
  },
  light: {
    text: "text-black",
    link: "text-black/60 hover:text-black",
    surface: "border-black/10 bg-white/80 backdrop-blur-lg",
    solid: "border-black/10 bg-white",
    button: "bg-black text-white hover:bg-black/80",
    logo: "brightness-0",
  },
};

const Nav = ({
  onOpenFeature,
}: {
  onOpenFeature: (feature: Feature) => void;
}) => {
  const { user, isLoading } = useAuth();
  const shouldReduceMotion = useReducedMotion() ?? false;

  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const [theme, setTheme] = useState<Theme>("dark");
  const [isScrolled, setIsScrolled] = useState(false);
  const [isNavHidden, setIsNavHidden] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const tone = tones[theme];
  const isHidden = isNavHidden && !isMenuOpen;

  useEffect(() => {
    let previousY = window.scrollY;
    let previousDirection = 0;
    let accumulatedScroll = 0;
    let frame = 0;

    // Reads the colour of whatever section is currently behind the bar.
    const sampleTheme = () => {
      const stack = document.elementsFromPoint(
        window.innerWidth / 2,
        NAV_SAMPLE_Y,
      );

      let next: Theme = "dark";

      for (const element of stack) {
        if (headerRef.current?.contains(element)) continue;

        const themed = element.closest<HTMLElement>("[data-nav-theme]");
        if (themed) {
          next = themed.dataset.navTheme === "light" ? "light" : "dark";
          break;
        }
      }

      setTheme(next);
    };

    const handleScroll = () => {
      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - previousY;

      previousY = currentY;
      setIsScrolled(currentY > 10);

      // Keep the navigation visible near the top of the page.
      if (currentY <= 80) {
        setIsNavHidden(false);
        previousDirection = 0;
        accumulatedScroll = 0;
        return;
      }

      if (Math.abs(delta) < 1) return;

      const direction = Math.sign(delta);

      // Start a fresh distance measurement whenever scroll direction changes.
      if (direction !== previousDirection) {
        previousDirection = direction;
        accumulatedScroll = delta;
      } else {
        accumulatedScroll += delta;
      }

      // A small threshold stops the bar flickering during tiny scroll changes.
      if (direction > 0 && accumulatedScroll >= 10) {
        setIsNavHidden(true);
        accumulatedScroll = 0;
      } else if (direction < 0 && accumulatedScroll <= -8) {
        setIsNavHidden(false);
        accumulatedScroll = 0;
      }
    };

    const onScroll = () => {
      handleScroll();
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
  }, []);

  // The menu only exists below the md breakpoint, so close it when the
  // window grows past that.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const closeOnWide = (event: MediaQueryListEvent) => {
      if (event.matches) setIsMenuOpen(false);
    };

    query.addEventListener("change", closeOnWide);
    return () => query.removeEventListener("change", closeOnWide);
  }, []);

  const closeMenu = () => setIsMenuOpen(false);

  const openApp = () => {
    closeMenu();
    onOpenFeature("signin");
  };

  const surface = isMenuOpen
    ? tone.solid
    : isScrolled
      ? tone.surface
      : "border-transparent bg-transparent";

  return (
    <motion.header
      ref={headerRef}
      initial={false}
      animate={{
        y: isHidden ? "-115%" : "0%",
        opacity: isHidden ? 0 : 1,
      }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 340, damping: 36, mass: 0.8 }
      }
      style={{ pointerEvents: isHidden ? "none" : "auto" }}
      onFocusCapture={() => setIsNavHidden(false)}
      onKeyDown={(event) => {
        if (event.key === "Escape" && isMenuOpen) {
          closeMenu();
          toggleRef.current?.focus();
        }
      }}
      className="fixed inset-x-0 top-0 z-50 will-change-transform"
    >
      <a
        className="absolute left-4 top-3 z-[60] -translate-y-[200%] rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black focus:translate-y-0"
        href="#main-content"
      >
        Skip to content
      </a>

      <div
        className={`border-b pt-[env(safe-area-inset-top)] transition-colors duration-300 ${surface} ${tone.text}`}
      >
        <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          {/* Brand */}
          <NavLink
            to="/"
            aria-label="Hitch Hiker home"
            onClick={closeMenu}
            className="flex shrink-0 items-center gap-2.5 text-[15px] font-semibold leading-none tracking-[-0.02em] sm:text-base"
          >
            <img
              className={`h-auto w-7 transition-[filter] duration-300 sm:w-8 ${tone.logo}`}
              src={assets.logoPlainWhite}
              alt=""
              width="44"
              height="32"
            />
            <span className="whitespace-nowrap">Hitch Hiker</span>
          </NavLink>

          {/* Links */}
          <nav
            className="hidden flex-1 items-center justify-center gap-10 md:flex"
            aria-label="Main navigation"
          >
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className={`inline-flex h-10 items-center whitespace-nowrap text-sm leading-none transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current ${tone.link}`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Account and menu */}
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={isMenuOpen}
              aria-controls={menuId}
              onClick={() => setIsMenuOpen((open) => !open)}
              className={`inline-flex h-10 items-center px-3 text-sm font-medium leading-none md:hidden focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current ${
                user ? "" : "-mr-3 sm:mr-0"
              }`}
            >
              {isMenuOpen ? "Close" : "Menu"}
            </button>

            {user ? (
              <ProfileMenu />
            ) : (
              <button
                type="button"
                onClick={openApp}
                disabled={isLoading}
                className={`hidden h-10 items-center justify-center rounded-full px-5 text-sm font-medium leading-none transition-colors duration-200 disabled:cursor-wait disabled:opacity-60 sm:inline-flex ${tone.button}`}
              >
                {isLoading ? "Loading…" : "Open app"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Menu for narrow screens */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id={menuId}
            key="menu"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
            className={`absolute inset-x-0 top-full max-h-[calc(100svh-4rem)] overflow-y-auto border-b md:hidden ${tone.solid} ${tone.text}`}
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto w-full max-w-[1200px] px-5 pb-8 pt-2 sm:px-8"
            >
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={closeMenu}
                  className="block py-3 text-[clamp(1.75rem,7vw,2.25rem)] font-semibold leading-tight tracking-[-0.04em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                >
                  {link.label}
                </a>
              ))}

              {!user && (
                <button
                  type="button"
                  onClick={openApp}
                  disabled={isLoading}
                  className={`mt-6 inline-flex h-12 w-full items-center justify-center rounded-full text-sm font-medium leading-none transition-colors duration-200 disabled:cursor-wait disabled:opacity-60 sm:hidden ${tone.button}`}
                >
                  {isLoading ? "Loading…" : "Open app"}
                </button>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Nav;
