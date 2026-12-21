import { useEffect, useId, useRef, useState } from "react";
import {
  HandHelping,
  LayoutDashboard,
  LogOut,
  X,
  Pencil,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { Link, useNavigate } from "react-router";
import { getAvatar } from "../common/avatar";
import useAuth from "../hooks/useAuth";
import { createPortal } from "react-dom";

const ProfileMenu = ({
  placement = "header",
}: {
  placement?: "header" | "sidebar";
}) => {
  const { user, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const mobileSheetRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const desktopLinkRef = useRef<HTMLAnchorElement>(null);
  const mobileLinkRef = useRef<HTMLAnchorElement>(null);

  const menuId = useId();
  const navigate = useNavigate();

  const closeMenu = () => setIsOpen(false);

  useEffect(() => {
    if (!isOpen) return;

    const mobileSheet = mobileSheetRef.current;
    const isMobile =
      mobileSheet !== null &&
      window.getComputedStyle(mobileSheet).display !== "none";

    if (isMobile) {
      closeButtonRef.current?.focus();
    } else {
      desktopLinkRef.current?.focus();
    }

    const previousOverflow = document.body.style.overflow;

    if (isMobile) {
      document.body.style.overflow = "hidden";
    }

    const closeOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        containerRef.current?.contains(target) ||
        mobileSheetRef.current?.contains(target)
      )
        return;
      closeMenu();
    };

    const handleKeyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
        triggerRef.current?.focus();
        return;
      }

      // Keep keyboard focus inside the mobile sheet.
      if (event.key === "Tab" && isMobile && mobileSheetRef.current) {
        const focusableElements =
          mobileSheetRef.current.querySelectorAll<HTMLElement>(
            "a[href], button:not([disabled])",
          );

        if (!focusableElements.length) return;

        const first = focusableElements[0];
        const last = focusableElements[focusableElements.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", handleKeyboard);

    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", handleKeyboard);

      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (!user) return null;

  const { name, initials, colorClassName } = getAvatar(
    user.full_name,
    user.email,
  );

  const itemClass =
    "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm text-secondary-text transition-colors hover:bg-page hover:text-primary focus-visible:-outline-offset-2";

  // Shared menu content for desktop and mobile.
  const renderMenuContent = (isMobile = false) => (
    <>
      <div className="m-1 mb-2 flex items-center gap-3 rounded-2xl bg-page p-3">
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-full text-sm font-semibold ${colorClassName}`}
          aria-hidden="true"
        >
          {initials}
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold" title={name}>
            {name}
          </p>

          <p
            className="mt-0.5 truncate text-xs text-secondary-text"
            title={user.email}
          >
            {user.email}
          </p>
        </div>

        {!user.full_name?.trim() && (
          <Link
            to="/dashboard/settings"
            state={{ openFullName: true }}
            className="grid size-9 shrink-0 place-items-center rounded-lg text-primary transition-colors hover:bg-surface"
            aria-label="Add your full name"
            title="Add your full name"
            onClick={closeMenu}
          >
            <Pencil size={16} strokeWidth={1.7} aria-hidden="true" />
          </Link>
        )}
      </div>

      <nav className="space-y-0.5 pt-1" aria-label="Your account">
        <Link
          ref={isMobile ? mobileLinkRef : desktopLinkRef}
          to="/dashboard"
          className={itemClass}
          onClick={closeMenu}
        >
          <LayoutDashboard size={17} strokeWidth={1.6} aria-hidden="true" />
          Home
        </Link>

        <Link
          to="/dashboard/settings"
          className={itemClass}
          onClick={closeMenu}
        >
          <Settings size={17} strokeWidth={1.6} aria-hidden="true" />
          Settings
        </Link>

        <Link
          to="/dashboard/contribute"
          className={itemClass}
          onClick={closeMenu}
        >
          <HandHelping size={17} strokeWidth={1.6} aria-hidden="true" />
          Contribute
        </Link>

        {user.is_superuser === true && (
          <Link to="/admin" className={itemClass} onClick={closeMenu}>
            <ShieldCheck size={17} strokeWidth={1.6} aria-hidden="true" />
            Administration
          </Link>
        )}
      </nav>

      <div className="mt-1 border-t border-divider/70 pt-1">
        <button
          className={itemClass}
          onClick={() => {
            closeMenu();
            signOut();
            navigate("/");
          }}
        >
          <LogOut size={17} strokeWidth={1.6} aria-hidden="true" />
          Log out
        </button>
      </div>
    </>
  );

  const mobileMenu =
    isOpen && typeof document !== "undefined"
      ? createPortal(
          <div className="fixed inset-0 z-[100] tablet:hidden">
            {/* Backdrop */}
            <button
              type="button"
              className="absolute inset-0 size-full cursor-default bg-black/40"
              aria-label="Close account menu"
              onClick={closeMenu}
            />

            {/* Bottom sheet */}
            <div
              ref={mobileSheetRef}
              id={`${menuId}-mobile`}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${menuId}-title`}
              className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-3xl bg-surface px-3 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-[0_-12px_48px_#192b3424]"
            >
              {/* Sheet header */}
              <div className="mb-3 flex items-center justify-between px-2">
                <div>
                  <div
                    className="mb-3 h-1 w-10 rounded-full bg-divider"
                    aria-hidden="true"
                  />
                  <h2
                    id={`${menuId}-title`}
                    className="text-base font-semibold"
                  >
                    Your account
                  </h2>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeMenu}
                  className="grid size-9 place-items-center rounded-full text-secondary-text transition-colors hover:bg-page hover:text-primary"
                  aria-label="Close account menu"
                >
                  <X size={19} />
                </button>
              </div>

              {renderMenuContent(true)}
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <div ref={containerRef} className="relative ml-auto tablet:ml-0">
        {/* Profile trigger */}
        <button
          ref={triggerRef}
          type="button"
          className={`peer grid size-10 place-items-center rounded-full text-[13px] font-semibold leading-none transition-opacity duration-200 hover:opacity-85 focus-visible:outline-none ${colorClassName}`}
          aria-label={`Open account for ${name}`}
          aria-expanded={isOpen}
          aria-controls={
            isOpen ? `${menuId}-dropdown ${menuId}-mobile` : undefined
          }
          onClick={() => setIsOpen((previous) => !previous)}
        >
          {initials}
        </button>

        {/* Keyboard focus ring. It takes the surrounding text colour, so it
            reads on both the black and the white bar. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[5px] rounded-full border-2 border-current opacity-0 transition-opacity duration-150 peer-focus-visible:opacity-100"
        />

        {/* Desktop dropdown */}
        {isOpen && (
          <div
            id={`${menuId}-dropdown`}
            className={`absolute z-50 hidden w-[min(320px,calc(100vw_-_40px))] rounded-3xl bg-surface p-2 shadow-[0_16px_56px_rgba(0,0,0,0.16)] tablet:block ${
              placement === "sidebar"
                ? "bottom-0 left-[calc(100%_+_18px)]"
                : "top-[calc(100%_+_14px)] right-0"
            }`}
          >
            {renderMenuContent()}
          </div>
        )}
      </div>

      {mobileMenu}
    </>
  );
};

export default ProfileMenu;
