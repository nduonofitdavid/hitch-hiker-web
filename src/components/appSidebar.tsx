import { Link, NavLink } from "react-router";
import { appNavigation } from "../common/navigation";
import LogoMark from "../brand/logoMark";
import ProfileMenu from "./profileMenu";

const AppSidebar = () => (
  <aside className="absolute inset-y-5 left-5 z-40 hidden w-20 flex-col items-center rounded-[28px] bg-surface pt-5 pb-4 shadow-[0_6px_24px_rgba(10,18,48,.14)] tablet:flex">
    <Link to="/dashboard" className="grid h-6 place-items-center" aria-label="Hitch Hiker home">
      <LogoMark className="text-primary h-[23px] w-8" />
    </Link>
    <nav className="mt-6 grid justify-items-center gap-1.5 [@media(max-height:500px)]:mt-3 [@media(max-height:500px)]:gap-0" aria-label="Main navigation">
      {appNavigation.map(({ label, path, icon: Icon, end }) => (
        <NavLink
          key={path}
          to={path}
          end={end}
          className={({ isActive }) =>
            `flex h-[54px] w-16 flex-col items-center justify-center gap-1 rounded-[18px] text-[11px] leading-[14px] font-semibold transition-colors focus-visible:-outline-offset-3 ${isActive ? "bg-nav-active text-primary" : "text-secondary-text hover:text-primary"}`
          }
        >
          <Icon size={21} aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
    <div className="mt-auto">
      <ProfileMenu placement="sidebar" />
    </div>
  </aside>
);

export default AppSidebar;
