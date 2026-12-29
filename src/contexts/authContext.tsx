import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import axios from "axios";
import { addFullName as saveFullName, getCurrentUser, login, loginWithGoogle, register } from "../common/auth";
import type { AuthUser } from "../interfaces/ctxInterfaces";
import { authContext } from "./authState";
import { api } from "../common/api";
import { isSessionRejected } from "../common/session";
import { clearUserData } from "../common/offline";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [showAuthScreen, setShowAuthScreen] = useState<boolean>(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const restoreRequestRef = useRef<AbortController | null>(null);
  const sessionRevisionRef = useRef(0);


  const signOut = useCallback(() => {
    sessionRevisionRef.current += 1;
    restoreRequestRef.current?.abort();
    localStorage.removeItem("auth_token");
    setUser(null);
    setIsLoading(false);
    setShowAuthScreen(false);
    clearUserData();
  }, []);

  useEffect(() => {
    const interceptor = api.interceptors.response.use((response) => response, (error: unknown) => {
      if (isSessionRejected(error, localStorage.getItem("auth_token"))) signOut();
      return Promise.reject(error);
    });
    return () => api.interceptors.response.eject(interceptor);
  }, [signOut]);

  useEffect(() => {
    const controller = new AbortController();
    restoreRequestRef.current = controller;
    const token = localStorage.getItem("auth_token");

    const restoreSession = async () => {
      try {
        if (token) {
          const restoredUser = await getCurrentUser(token, controller.signal);
          if (!controller.signal.aborted) setUser(restoredUser);
        }
      } catch (error) {
        if (!controller.signal.aborted && localStorage.getItem("auth_token") === token && axios.isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0)) {
          localStorage.removeItem("auth_token");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    void restoreSession();
    return () => controller.abort();
  }, []);

  const startSession = async (authenticate: () => ReturnType<typeof login>, signal?: AbortSignal) => {
    const revision = ++sessionRevisionRef.current;
    restoreRequestRef.current?.abort();
    setIsLoading(false);
    const session = await authenticate();
    signal?.throwIfAborted();
    if (sessionRevisionRef.current !== revision) throw new Error("Your session changed. Please sign in again.");
    localStorage.setItem("auth_token", session.token);
    setUser(session.user);
  };

  const signIn = (email: string, password: string, signal?: AbortSignal) => startSession(() => login(email, password, signal), signal);
  const signInWithGoogle = (code: string, state: string) => startSession(() => loginWithGoogle(code, state));
  // The account stays locked until its emailed link is opened.
  const signUp = register;

  const addFullName = async (name: string, signal?: AbortSignal) => {
    const sessionUser = user;
    const token = localStorage.getItem("auth_token");
    const revision = sessionRevisionRef.current;
    if (!sessionUser || !token) throw new Error("Please sign in again before adding your name.");

    const updatedUser = await saveFullName(name, token, signal);
    signal?.throwIfAborted();
    if (sessionRevisionRef.current !== revision || localStorage.getItem("auth_token") !== token || updatedUser.id !== sessionUser.id) {
      throw new Error("Your session changed. Please sign in again.");
    }
    setUser((currentUser) => currentUser?.id === sessionUser.id ? updatedUser : currentUser);
  };

  return <authContext.Provider value={{ showAuthScreen, setShowAuthScreen, user, isLoading, isLoggedIn: Boolean(user), signIn, signInWithGoogle, signUp, addFullName, signOut }}>
    {children}
  </authContext.Provider>;
};
