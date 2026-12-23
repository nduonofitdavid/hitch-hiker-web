import { ArrowLeft, ClipboardCheck, LayoutDashboard, MapPinned, ScrollText, ShieldCheck } from "lucide-react";
import { Link, NavLink } from "react-router";
import { assets } from "../../assets/assets";

const items = [
  { path: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { path: "/admin/reviews", label: "Reviews", icon: ClipboardCheck, end: false },
  { path: "/admin/catalogue", label: "Catalogue", icon: MapPinned, end: false },
  { path: "/admin/activity", label: "Activity", icon: ScrollText, end: false },
];

const AdminNav = ({ mobile = false }: { mobile?: boolean }) => {
  const links = items.map(({ path, label, icon: Icon, end }) => <NavLink key={path} to={path} end={end} className={({ isActive }) => mobile ? `flex min-h-[64px] flex-col items-center justify-center gap-1.5 rounded-lg px-1 text-[10px] font-medium ${isActive ? "bg-selected-item text-primary" : "text-secondary-text"}` : `flex min-h-12 items-center gap-3 rounded-xl px-4 text-sm font-medium transition-colors ${isActive ? "bg-selected-item text-primary" : "text-secondary-text hover:bg-page hover:text-main-text"}`}><Icon size={mobile ? 19 : 18} strokeWidth={1.7} aria-hidden="true" />{label}</NavLink>);

  if (mobile) return <nav className="relative z-30 grid shrink-0 grid-cols-4 gap-1 border-t border-divider bg-surface px-2 pt-1 pb-[max(4px,env(safe-area-inset-bottom))] tablet:hidden" aria-label="Administration">{links}</nav>;
  return <aside className="hidden w-[220px] shrink-0 flex-col border-r border-divider bg-surface px-4 py-6 tablet:flex desktop:w-[240px]">
    <Link to="/admin" className="flex items-center gap-2.5 px-3 text-xl font-semibold tracking-[-0.04em]"><img src={assets.logoPlainWhite} className="brand-mark h-7 w-8" alt="" />Hitch Hiker</Link>
    <span className="mt-4 ml-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-divider px-2.5 py-1 text-[10px] font-medium text-secondary-text"><ShieldCheck size={12} aria-hidden="true" />Administration</span>
    <nav className="mt-9 space-y-2" aria-label="Administration">{links}</nav>
    <Link to="/dashboard" className="mt-auto flex min-h-12 items-center gap-2 rounded-xl px-4 text-xs font-medium text-secondary-text hover:bg-page hover:text-primary"><ArrowLeft size={15} aria-hidden="true" />Back to your map</Link>
  </aside>;
};

export default AdminNav;
