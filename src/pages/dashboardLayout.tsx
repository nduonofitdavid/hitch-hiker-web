import { Outlet } from "react-router";
import { Suspense, type ReactNode } from "react";
import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import AppSidebar from "../components/appSidebar";
import DashNav from "../components/dashnav";
import { CatalogueProvider } from "../contexts/catalogueContext";

const DashboardLayout = ({ children }: { children?: ReactNode }) => {
  return (
    <LazyMotion features={domAnimation}><MotionConfig reducedMotion="user"><CatalogueProvider>
      <div className="app-shell relative h-dvh min-h-0 overflow-hidden bg-page">
        <a href="#main-content" className="fixed top-3 left-3 z-[1000] -translate-y-[150%] rounded-lg bg-action px-5 py-3 text-sm text-white focus:translate-y-0">Skip to content</a>
        <AppSidebar />
        <main id="main-content" className="peer absolute inset-0 isolate overflow-hidden"><Suspense fallback={<div className="grid h-full place-items-center text-sm text-secondary-text" role="status">Opening your workspace…</div>}>{children ?? <Outlet />}</Suspense></main>
        <DashNav />
      </div>
    </CatalogueProvider></MotionConfig></LazyMotion>
  );
};

export default DashboardLayout;
