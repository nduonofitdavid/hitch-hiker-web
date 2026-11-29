import useAuth from "../hooks/useAuth";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";

const DashboardRoute = ({ children }: { children: ReactNode }) => {
  const { user, isLoading, setShowAuthScreen } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!isLoading && !user) setShowAuthScreen(true);
  }, [user, isLoading, setShowAuthScreen]);

  if (isLoading) return <main className="grid min-h-screen place-items-center text-sm text-secondary-text" role="status">Loading your account…</main>;
  return user ? children : <Navigate to="/" replace state={{ returnTo: location.pathname }} />;
};

export default DashboardRoute;
