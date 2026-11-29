import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import axios from "axios";
import { getCurrentUser, login, register } from "../common/auth";
import type { AuthUser } from "../interfaces/ctxInterfaces";
import { authContext } from "./authState";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [showAuthScreen, setShowAuthScreen] = useState<boolean>(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const restoreRequestRef = useRef<AbortController | null>(null);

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
        if (axios.isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0)) {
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
    restoreRequestRef.current?.abort();
    setIsLoading(false);
    const session = await login(email, password, signal);
    signal?.throwIfAborted();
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

  const signOut = () => {
    restoreRequestRef.current?.abort();
    localStorage.removeItem("auth_token");
    setUser(null);
    setIsLoading(false);
    setShowAuthScreen(false);
  };

  return <authContext.Provider value={{ showAuthScreen, setShowAuthScreen, user, isLoading, isLoggedIn: Boolean(user), signIn, signUp, signOut }}>
    {children}
  </authContext.Provider>;
};
