import { Route, Routes, useLocation, useNavigate } from "react-router";
import { Toaster } from "react-hot-toast";
import { lazy, Suspense, useState } from "react";

// components
import Nav from "./components/nav";
import DashboardRoute from "./components/dashboardRoute";
import FeatureDialog from "./components/featureDialog";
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

// admin
import AdminRoute from "./components/admin/adminRoute";
import AdminLayout from "./pages/admin/adminLayout";
import AdminDashboard from "./pages/admin/adminDashboard";


const App = () => {
  const location = useLocation();
  const pathname = location.pathname;
  const navigate = useNavigate();
  const isDashboard = pathname.startsWith("/dashboard");
  const isAdminRoute = pathname.startsWith("/admin");
  const [feature, setFeature] = useState<Feature | null>(null);
  const [plannerAfterAuth, setPlannerAfterAuth] = useState(false);
  const { user, showAuthScreen, setShowAuthScreen } = useAuth();
  const authMode = feature === "signup" ? "signup" : "signin";
  const openFeature = (nextFeature: Feature) => {
    if (nextFeature === "planner") {
      setFeature(null);
      if (user) navigate("/dashboard", { state: { openPlanner: true } });
      else {
        setPlannerAfterAuth(true);
        setFeature("signin");
        setShowAuthScreen(true);
      }
      return;
    }
    setPlannerAfterAuth(false);
    setFeature(nextFeature);
    setShowAuthScreen(nextFeature === "signin" || nextFeature === "signup");
  };
  const closeAuth = () => {
    setShowAuthScreen(false);
    setFeature(null);
    setPlannerAfterAuth(false);
  };
  const finishAuth = () => {
    closeAuth();
    if (plannerAfterAuth) { navigate("/dashboard", { state: { openPlanner: true } }); return; }
    const returnTo = location.state?.returnTo;
    if (typeof returnTo === "string" && returnTo.startsWith("/dashboard")) {
      navigate(returnTo, { replace: true, state: null });
    }
  };
  return (
    <>
      <Toaster />
      {!isAdminRoute && !isDashboard && <Nav onOpenFeature={openFeature} />}
      <Routes>
        <Route path="/" element={<Landing onOpenFeature={openFeature} />} />
        <Route path="/dashboard/" element={
          <DashboardRoute>
            <Suspense fallback={<div className="grid min-h-dvh place-items-center text-sm text-secondary-text" role="status">Opening your workspace…</div>}><DashboardLayout /></Suspense>
          </DashboardRoute>
        }>
          <Route index element={<DashBoard />} />
          <Route path="trips" element={<Trips />} />
          <Route path="places" element={<Places />} />
          <Route path="settings" element={<Profile />} />
        </Route>
        <Route path = "/admin/" element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }>
          <Route index element={<AdminDashboard />} />
        </Route>
      </Routes>
      <FeatureDialog feature={showAuthScreen || feature === "signin" || feature === "signup" ? null : feature} onClose={() => setFeature(null)} />
      {showAuthScreen && <SignIn key={authMode} mode={authMode} onClose={closeAuth} onSuccess={finishAuth} onChangeMode={setFeature} />}
    </>
  )
}

export default App;
