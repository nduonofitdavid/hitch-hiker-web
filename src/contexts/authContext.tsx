import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import axios from "axios";
import { addFullName as saveFullName, getCurrentUser, login, register } from "../common/auth";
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

  const signIn = async (email: string, password: string, signal?: AbortSignal) => {
    const revision = ++sessionRevisionRef.current;
    restoreRequestRef.current?.abort();
    setIsLoading(false);
    const session = await login(email, password, signal);
    signal?.throwIfAborted();
    if (sessionRevisionRef.current !== revision) throw new Error("Your session changed. Please sign in again.");
    localStorage.setItem("auth_token", session.token);
    setUser(session.user);
  };

  const signUp = async (fullName: string, email: string, password: string, signal?: AbortSignal) => {
    await register(fullName, email, password, signal);
    try {
      await signIn(email, password, signal);
    } catch (error) {
      if (signal?.aborted) throw error;
      throw new Error("Your account was created. Please switch to sign in to continue.", { cause: error });
    }
  };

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

  return <authContext.Provider value={{ showAuthScreen, setShowAuthScreen, user, isLoading, isLoggedIn: Boolean(user), signIn, signUp, addFullName, signOut }}>
    {children}
  </authContext.Provider>;
};
