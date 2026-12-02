import { Link, Outlet } from "react-router";
import { Suspense } from "react";
import type { ReactNode } from "react";
import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import { assets } from "../assets/assets";
import AppSidebar from "../components/appSidebar";
import DashNav from "../components/dashnav";
import ProfileMenu from "../components/profileMenu";
import { CatalogueProvider } from "../contexts/catalogueContext";

const DashboardLayout = ({ children }: { children?: ReactNode }) => {
  return (
    <LazyMotion features={domAnimation}><MotionConfig reducedMotion="user"><CatalogueProvider>
      <div className="flex h-dvh min-h-0 overflow-hidden bg-page">
        <a href="#main-content" className="fixed top-3 left-3 z-[1000] -translate-y-[150%] rounded-lg bg-action px-5 py-3 text-sm text-white focus:translate-y-0">Skip to content</a>
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="relative z-40 flex min-h-[62px] shrink-0 items-center justify-between gap-4 border-b border-divider bg-surface px-5 tablet:hidden">
            <Link to="/dashboard" className="flex items-center gap-2.5 text-lg font-semibold tracking-[-0.04em]" aria-label="Hitch Hiker home"><img src={assets.logoPlain} className="brand-mark h-6 w-7" alt="" />Hitch Hiker</Link>
            <ProfileMenu />
          </header>
          <main id="main-content" className="relative isolate min-h-0 min-w-0 flex-1 overflow-hidden"><Suspense fallback={<div className="grid h-full place-items-center text-sm text-secondary-text" role="status">Opening your workspace…</div>}>{children ?? <Outlet />}</Suspense></main>
          <DashNav />
        </div>
      </div>
    </CatalogueProvider></MotionConfig></LazyMotion>
  );
};

export default DashboardLayout;
