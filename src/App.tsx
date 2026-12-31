import { Route, Routes, useLocation, useNavigate } from "react-router";
import { Toaster } from "react-hot-toast";
import { lazy, Suspense, useState } from "react";
import {Analytics} from "@vercel/analytics/react";

// components
import Nav from "./components/nav";
import DashboardRoute from "./components/dashboardRoute";
import type { Feature } from "./components/featureDialog";
import SignIn from "./components/signin";
import useAuth from "./hooks/useAuth";

// pages
import Landing from "./pages/landing";
const DashboardLayout = lazy(() => import("./pages/dashboardLayout"));
const DashBoard = lazy(() => import("./pages/dashboard"));
const Trips = lazy(() => import("./pages/trips"));
const Places = lazy(() => import("./pages/places"));
const Profile = lazy(() => import("./pages/profile"));
const Contribute = lazy(() => import("./pages/contribute"));
const ResetPassword = lazy(() => import("./pages/resetPassword"));
const VerifyEmail = lazy(() => import("./pages/verifyEmail"));
const GoogleCallback = lazy(() => import("./pages/googleCallback"));
const Privacy = lazy(() => import("./pages/privacy"));
const Terms = lazy(() => import("./pages/terms"));
const Unauthorized = lazy(() => import("./pages/unauthorized"));
const NotFound = lazy(() => import("./pages/notfound"));

// admin
import AdminRoute from "./components/admin/adminRoute";
import OfflineBanner from "./components/pwa/offlineBanner";
import ReloadPrompt from "./components/pwa/reloadPrompt";
const AdminLayout = lazy(() => import("./pages/admin/adminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/adminDashboard"));
const AdminModeration = lazy(() => import("./pages/admin/adminModeration"));
const AdminCatalogue = lazy(() => import("./pages/admin/adminCatalogue"));
const AdminActivity = lazy(() => import("./pages/admin/adminActivity"));

// Password reset, email verification and Google sign-in put one-time secrets in
// the query string, so analytics only ever sees the path.
const withoutQuery = <T extends { url: string }>(event: T): T => ({ ...event, url: event.url.split(/[?#]/)[0] });

const legalFallback = <div data-nav-theme="dark" className="min-h-dvh bg-hitch" role="status"><span className="sr-only">Opening this page…</span></div>;

const AccountError = ({ unauthorized = false }: { unauthorized?: boolean }) => {
  const { user, isLoading } = useAuth();
  const Page = unauthorized ? Unauthorized : NotFound;
  if (isLoading) return <main className="grid min-h-dvh place-items-center text-sm text-secondary-text" role="status">Loading your account…</main>;
  return <Suspense fallback={<div className="grid min-h-dvh place-items-center text-sm text-secondary-text" role="status">Opening this page…</div>}>{user ? <DashboardLayout><Page embedded /></DashboardLayout> : <main id="main-content"><Page /></main>}</Suspense>;
};

const App = () => {
  const location = useLocation();
  const pathname = location.pathname;
  const navigate = useNavigate();
  const isDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const [feature, setFeature] = useState<Feature | null>(null);
  const [destinationAfterAuth, setDestinationAfterAuth] = useState<"planner" | "contribute" | null>(null);
  const { user, showAuthScreen, setShowAuthScreen } = useAuth();
  const authMode = feature === "signup" ? "signup" : "signin";

  const openFeature = (nextFeature: Feature) => {
    if (nextFeature === "planner" || nextFeature === "contribute") {
      setFeature(null);
      if (user) navigate(nextFeature === "planner" ? "/dashboard" : "/dashboard/contribute", { state: nextFeature === "planner" ? { openPlanner: true } : null });
      else {
        setDestinationAfterAuth(nextFeature);
        setFeature("signin");
        setShowAuthScreen(true);
      }
      return;
    }
    setDestinationAfterAuth(null);
    setFeature(nextFeature);
    setShowAuthScreen(nextFeature === "signin" || nextFeature === "signup");
  };

  const closeAuth = () => {
    setShowAuthScreen(false);
    setFeature(null);
    setDestinationAfterAuth(null);
  };

  const finishAuth = () => {
    closeAuth();
    if (destinationAfterAuth) { navigate(destinationAfterAuth === "planner" ? "/dashboard" : "/dashboard/contribute", { state: destinationAfterAuth === "planner" ? { openPlanner: true } : null }); return; }
    const returnTo = location.state?.returnTo;
    if (typeof returnTo === "string" && returnTo.startsWith("/dashboard")) {
      navigate(returnTo, { replace: true, state: null });
    }
  };

  return (
    <>
      <Toaster />
      <OfflineBanner />
      {!isAdminRoute && !isDashboard && (["/", "/reset-password", "/privacy", "/terms"].includes(pathname) || !user) && <Nav onOpenFeature={openFeature} />}
      <Routes>
        <Route path="/" element={<Landing onOpenFeature={openFeature} />} />
        <Route path="/privacy" element={<Suspense fallback={legalFallback}><Privacy onOpenFeature={openFeature} /></Suspense>} />
        <Route path="/terms" element={<Suspense fallback={legalFallback}><Terms onOpenFeature={openFeature} /></Suspense>} />
        <Route path="/reset-password" element={<Suspense fallback={<div className="grid min-h-dvh place-items-center text-sm text-secondary-text" role="status">Opening password reset…</div>}><ResetPassword /></Suspense>} />
        <Route path="/verify-email" element={<Suspense fallback={<div className="grid min-h-dvh place-items-center text-sm text-secondary-text" role="status">Opening email verification…</div>}><VerifyEmail /></Suspense>} />
        <Route path="/auth/google/callback" element={<Suspense fallback={<div className="grid min-h-dvh place-items-center text-sm text-secondary-text" role="status">Finishing sign-in…</div>}><GoogleCallback /></Suspense>} />
        <Route path="/unauthorized" element={<AccountError unauthorized />} />
        <Route path="/notfound" element={<AccountError />} />
        <Route path="/dashboard/" element={
          <DashboardRoute>
            <Suspense fallback={<div className="grid min-h-dvh place-items-center text-sm text-secondary-text" role="status">Opening your workspace…</div>}><DashboardLayout /></Suspense>
          </DashboardRoute>
        }>
          <Route index element={<DashBoard />} />
          <Route path="trips" element={<Trips />} />
          <Route path="places" element={<Places />} />
          <Route path="settings" element={<Profile />} />
          <Route path="contribute" element={<Contribute />} />
          <Route path="*" element={<NotFound embedded />} />
        </Route>
        <Route path = "/admin/" element={
          <AdminRoute>
            <Suspense fallback={<div className="grid min-h-dvh place-items-center text-sm text-secondary-text" role="status">Opening administration…</div>}><AdminLayout /></Suspense>
          </AdminRoute>
        }>
          <Route index element={<AdminDashboard />} />
          <Route path="reviews" element={<AdminModeration />} />
          <Route path="catalogue" element={<AdminCatalogue />} />
          <Route path="activity" element={<AdminActivity />} />
          <Route path="*" element={<NotFound embedded />} />
        </Route>
        <Route path="*" element={<AccountError />} />
      </Routes>
      {showAuthScreen && <SignIn mode={authMode} onClose={closeAuth} onSuccess={finishAuth} onChangeMode={setFeature} />}
      <ReloadPrompt />
      <Analytics beforeSend={withoutQuery} />
    </>
  )
}

export default App;
