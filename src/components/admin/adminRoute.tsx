import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import axios from "axios";
import { Link, Navigate } from "react-router";
import { verifyAdmin } from "../../common/auth";
import { apiErrorMessage } from "../../common/api";
import useAuth from "../../hooks/useAuth";
import RequestState from "../requestState";

type AccessCheck = { userId: string; token: string; status: "allowed" | "denied" | "error"; message?: string };

const AdminRoute = ({ children }: { children: ReactNode }) => {
  const { user, isLoading, signOut } = useAuth();
  const [check, setCheck] = useState<AccessCheck | null>(null);
  const [revision, setRevision] = useState(0);
  const token = localStorage.getItem("auth_token");
  const userId = user?.id;
  const isAdmin = user?.is_superuser === true;

  useEffect(() => {
    if (isLoading || !isAdmin || !userId || !token) return;
    const controller = new AbortController();
    const validate = async () => {
      setCheck(null);
      try {
        const verified = await verifyAdmin(token, controller.signal);
        if (!controller.signal.aborted) setCheck({ userId, token, status: verified.id === userId && verified.is_superuser === true ? "allowed" : "denied" });
      } catch (error) {
        if (controller.signal.aborted || localStorage.getItem("auth_token") !== token) return;
        if (axios.isAxiosError(error) && error.response?.status === 401) signOut();
        const denied = axios.isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0);
        setCheck({ userId, token, status: denied ? "denied" : "error", message: apiErrorMessage(error) });
      }
    };
    void validate();
    return () => controller.abort();
  }, [userId, isAdmin, isLoading, token, revision, signOut]);

  if (isLoading) return <main className="grid min-h-dvh place-items-center text-sm text-secondary-text" role="status">Loading your account…</main>;
  if (!user || user.is_superuser !== true || !token) return <Navigate to="/unauthorized" replace />;
  if (!check || check.userId !== user.id || check.token !== token) return <main className="grid min-h-dvh place-items-center text-sm text-secondary-text" role="status">Checking administrator access…</main>;
  if (check.status === "denied") return <Navigate to="/unauthorized" replace />;
  if (check.status === "error") return <main className="grid min-h-dvh place-items-center px-5"><div><RequestState error={check.message} onRetry={() => { setCheck(null); setRevision((value) => value + 1); }} /><Link to="/dashboard" className="mx-auto flex min-h-11 w-fit items-center text-sm font-semibold text-primary">Back to your home</Link></div></main>;
  return children;
};

export default AdminRoute;
