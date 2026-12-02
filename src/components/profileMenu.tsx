import { useEffect, useId, useRef, useState } from "react";
import { HandHelping, LayoutDashboard, LogOut, Pencil, Settings, ShieldCheck, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router";
import useAuth from "../hooks/useAuth";

const ProfileMenu = ({ placement = "header" }: { placement?: "header" | "sidebar" }) => {
  const { user, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const menuId = useId();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    firstLinkRef.current?.focus();
    const closeOutside = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  if (!user) return null;
  const name = user.full_name?.trim() || user.email.split("@")[0];
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const itemClass = "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-[13px] text-secondary-text transition-colors hover:bg-page hover:text-primary focus-visible:-outline-offset-2";

  return (
    <div className="relative ml-auto tablet:ml-0" ref={containerRef} onBlur={(event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
    }}>
      <button ref={triggerRef} className="grid size-11 place-items-center rounded-full border-[3px] border-surface bg-action text-sm font-semibold text-white shadow-[0_0_0_1px_var(--color-divider)] transition-shadow hover:shadow-[0_0_0_3px_var(--color-divider)]" aria-label={`Open account for ${name}`} aria-expanded={isOpen} aria-controls={isOpen ? menuId : undefined} onClick={() => setIsOpen(!isOpen)}>
        {initials}
      </button>
      {isOpen && <div id={menuId} className={`absolute z-50 w-[min(320px,calc(100vw_-_40px))] rounded-2xl border border-divider/80 bg-surface p-2 shadow-[0_12px_48px_#192b3424] ${placement === "sidebar" ? "bottom-0 left-[calc(100%_+_18px)]" : "top-[calc(100%_+_14px)] right-0"}`}>
        <div className="m-1 flex items-center gap-3 rounded-xl border border-divider/70 bg-page p-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full border border-divider bg-surface text-primary"><UserRound size={21} strokeWidth={1.6} aria-hidden="true" /></span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold" title={name}>{name}</p>
            <p className="mt-0.5 truncate text-xs text-secondary-text" title={user.email}>{user.email}</p>
          </div>
          {!user.full_name?.trim() && <Link to="/dashboard/settings" state={{ openFullName: true }} className="grid size-9 shrink-0 place-items-center rounded-lg text-primary transition-colors hover:bg-surface" aria-label="Add your full name" title="Add your full name" onClick={() => setIsOpen(false)}><Pencil size={16} strokeWidth={1.7} aria-hidden="true" /></Link>}
        </div>
        <nav className="space-y-0.5 pt-1" aria-label="Your account">
          <Link ref={firstLinkRef} to="/dashboard" className={itemClass} onClick={() => setIsOpen(false)}><LayoutDashboard size={17} strokeWidth={1.6} aria-hidden="true" />Go to dashboard</Link>
          <Link to="/dashboard/settings" className={itemClass} onClick={() => setIsOpen(false)}><Settings size={17} strokeWidth={1.6} aria-hidden="true" />Settings</Link>
          <Link to="/dashboard/contribute" className={itemClass} onClick={() => setIsOpen(false)}><HandHelping size={17} strokeWidth={1.6} aria-hidden="true" />Contribute</Link>
          {user.is_superuser === true && <Link to="/admin" className={itemClass} onClick={() => setIsOpen(false)}><ShieldCheck size={17} strokeWidth={1.6} aria-hidden="true" />Administration</Link>}
        </nav>
        <div className="mt-1 border-t border-divider/70 pt-1">
          <button className={itemClass} onClick={() => { setIsOpen(false); signOut(); navigate("/"); }}><LogOut size={17} strokeWidth={1.6} aria-hidden="true" />Log out</button>
        </div>
      </div>}
    </div>
  );
};

export default ProfileMenu;
