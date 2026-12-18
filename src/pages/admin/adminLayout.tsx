import { Link, Outlet, useLocation, useNavigate } from "react-router";
import { Suspense, useLayoutEffect } from "react";
import axios from "axios";
import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import AdminNav from "../../components/admin/adminNav";
import ProfileMenu from "../../components/profileMenu";
import { api } from "../../common/api";
import useAuth from "../../hooks/useAuth";

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();
  const section = location.pathname.split("/")[2];
  const title = location.pathname.endsWith("/walking-segments") ? "Walking transfers" : ({ reviews: "Reviews", catalogue: "Catalogue", activity: "Activity" } as Record<string, string>)[section] ?? "Overview";

  useLayoutEffect(() => {
    let active = true;
    const interceptor = api.interceptors.response.use((response) => response, (error: unknown) => {
      const token = localStorage.getItem("auth_token");
      if (active && token && axios.isAxiosError(error) && error.config?.headers.get("Authorization") === `Bearer ${token}` && [401, 403].includes(error.response?.status ?? 0)) {
        if (error.response?.status === 401) signOut();
        navigate("/unauthorized", { replace: true });
      }
      return Promise.reject(error);
    });
    return () => { active = false; api.interceptors.response.eject(interceptor); };
  }, [navigate, signOut]);

  return <LazyMotion features={domAnimation}><MotionConfig reducedMotion="user">
    <div className="flex h-dvh min-h-0 overflow-hidden bg-page">
      <a href="#main-content" className="fixed top-3 left-3 z-[1000] -translate-y-[150%] rounded-lg bg-action px-5 py-3 text-sm text-white focus:translate-y-0">Skip to content</a>
      <AdminNav />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="relative z-40 flex min-h-[76px] shrink-0 items-center justify-between gap-4 border-b border-divider bg-surface px-5 tablet:px-8">
          <div className="flex min-w-0 items-center gap-3"><Link to="/dashboard" className="grid size-10 shrink-0 place-items-center rounded-lg text-secondary-text hover:bg-page tablet:hidden" aria-label="Back to your map"><ArrowLeft size={18} aria-hidden="true" /></Link><div className="min-w-0"><p className="flex items-center gap-1.5 text-[10px] text-secondary-text"><ShieldCheck size={12} aria-hidden="true" />Administration</p><p className="mt-1 text-sm font-semibold">{title}</p></div></div>
          <ProfileMenu />
        </header>
        <main id="main-content" className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-5 py-7 tablet:px-8 tablet:py-8"><div className="mx-auto max-w-[1320px]"><Suspense fallback={<p className="py-16 text-sm text-secondary-text" role="status">Opening administration…</p>}><Outlet /></Suspense></div></main>
        <AdminNav mobile />
      </div>
    </div>
  </MotionConfig></LazyMotion>;
};

export default AdminLayout;
