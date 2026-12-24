import { Link, NavLink } from "react-router";
import { assets } from "../assets/assets";
import { appNavigation } from "../common/navigation";
import ProfileMenu from "./profileMenu";
import { lookInSession } from "../common/session";

const AppSidebar = () => {
  const isLight = lookInSession("hitch-hiker-theme") === "light";
  return (
    <aside className="relative z-40 hidden w-[92px] shrink-0 flex-col items-center border-r border-divider bg-surface py-7 tablet:flex [@media(max-height:600px)]:py-4">
      <Link
        to="/dashboard"
        className="flex flex-col items-center gap-3"
        aria-label="Hitch Hiker home"
      >
        <img
          src={isLight ? assets.logoPlain : assets.logoPlainWhite}
          alt=""
          className="brand-mark h-8 w-9"
        />
        <span className="text-[10px] font-semibold tracking-[-0.02em] [@media(max-height:600px)]:hidden">
          Hitch Hiker
        </span>
      </Link>
      <nav
        className="mt-10 grid w-full gap-3 px-2 [@media(max-height:600px)]:mt-4 [@media(max-height:600px)]:gap-1"
        aria-label="Main navigation"
      >
        {appNavigation.map(({ label, path, icon: Icon, end }) => (
          <NavLink
            key={path}
            to={path}
            end={end}
            className={({ isActive }) =>
              `flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-xl text-[11px] transition-colors [@media(max-height:600px)]:min-h-14 ${isActive ? "bg-selected-item font-semibold text-primary" : "text-secondary-text hover:bg-page hover:text-primary"}`
            }
          >
            <Icon size={23} strokeWidth={1.6} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto">
        <ProfileMenu placement="sidebar" />
      </div>
    </aside>
  );
};

export default AppSidebar;
