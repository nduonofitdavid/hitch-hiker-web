import { NavLink } from "react-router";
import { appNavigation } from "../common/navigation";

const DashNav = () => (
  <nav
    className="relative z-40 flex shrink-0 items-center justify-around border-t border-divider bg-surface px-4 pt-1 pb-[max(6px,env(safe-area-inset-bottom))] tablet:hidden"
    aria-label="Main navigation"
  >
    {appNavigation.map(({ label, path, icon: Icon, end }) => (
      <NavLink
        key={path}
        to={path}
        end={end}
        className={({ isActive }) =>
          `flex min-h-[58px] w-[88px] flex-col items-center justify-center gap-1 rounded-xl text-[10px] transition-colors ${isActive ? "font-semibold text-primary" : "text-secondary-text"}`
        }
      >
        {({ isActive }) => (
          <>
            <span
              className={`grid h-8 w-14 place-items-center rounded-full transition-colors ${isActive ? "bg-selected-item" : ""}`}
            >
              <Icon
                size={22}
                strokeWidth={isActive ? 1.9 : 1.6}
                aria-hidden="true"
              />
            </span>
            {label}
          </>
        )}
      </NavLink>
    ))}
  </nav>
);

export default DashNav;
