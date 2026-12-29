import { NavLink } from "react-router";
import { appNavigation } from "../common/navigation";

/* Floats over the page on phones, and steps aside for screens that cover everything. */
const DashNav = () => (
  <nav
    className="absolute bottom-[calc(20px_+_env(safe-area-inset-bottom))] left-1/2 z-40 flex -translate-x-1/2 gap-0.5 rounded-[30px] border border-tab-bar-edge bg-tab-bar p-[5px] shadow-[0_8px_28px_rgba(10,18,48,.18)] backdrop-blur-[18px] backdrop-saturate-[1.6] peer-has-data-cover:hidden tablet:hidden"
    aria-label="Main navigation"
  >
    {appNavigation.map(({ label, path, icon: Icon, end }) => (
      <NavLink
        key={path}
        to={path}
        end={end}
        className={({ isActive }) =>
          `flex h-12 w-20 flex-col items-center justify-center gap-0.5 rounded-3xl text-[11px] leading-[14px] font-semibold transition-colors focus-visible:-outline-offset-3 ${isActive ? "bg-nav-active text-primary" : ""}`
        }
      >
        <Icon size={20} aria-hidden="true" />
        {label}
      </NavLink>
    ))}
  </nav>
);

export default DashNav;
