import axios from "axios";
import type { AuthUser } from "../interfaces/ctxInterfaces";
import { api } from "./api";

export const getCurrentUser = async (token: string, signal?: AbortSignal) => {
  const { data } = await api.post<AuthUser>("/auth/login/test-token", {}, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });
  return data;
};

export const verifyAdmin = async (token: string, signal?: AbortSignal) => {
  const { data } = await api.post<AuthUser>("/auth/login/test-token-admin", {}, {
    headers: { Authorization: `Bearer ${token}` }, signal,
  });
  return data;
};

export const login = async (email: string, password: string, signal?: AbortSignal) => {
  const form = new URLSearchParams({ username: email.trim(), password });
  const { data } = await api.post<{ access_token: string }>("/auth/login/access-token", form, { signal });
  const user = await getCurrentUser(data.access_token, signal);
  return { token: data.access_token, user };
};

const googleKey = "google_sign_in";

export const startGoogleSignIn = async (signal?: AbortSignal) => {
  const { data } = await api.get<{ authorization_url: string; state: string; code_verifier: string }>("/auth/google/authorize", { signal });
  sessionStorage.setItem(googleKey, JSON.stringify({ state: data.state, verifier: data.code_verifier }));
  window.location.assign(data.authorization_url);
};

export const loginWithGoogle = async (code: string, state: string) => {
  const saved = JSON.parse(sessionStorage.getItem(googleKey) ?? "null") as { state: string; verifier: string } | null;
  sessionStorage.removeItem(googleKey);
  if (!code || !saved || saved.state !== state) throw new Error("This Google sign-in has expired. Please try again.");
  const { data } = await api.post<{ access_token: string }>("/auth/google/login", { code, code_verifier: saved.verifier });
  const user = await getCurrentUser(data.access_token);
  return { token: data.access_token, user };
};

export const register = async (fullName: string, email: string, password: string, signal?: AbortSignal) => {
  await api.post("/auth/sign-up", { full_name: fullName.trim(), email: email.trim(), password }, { signal });
};

export const addFullName = async (name: string, token: string, signal?: AbortSignal): Promise<AuthUser> => {
  const fullName = name.trim();
  if (!fullName || fullName.length > 255) throw new Error("Enter a full name between 1 and 255 characters.");
  const { data } = await api.post<AuthUser>("/user/profile/add-fullname", undefined, {
    params: { name: fullName },
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });
  // This endpoint returns the user model; retain only public account details.
  return { id: data.id, full_name: data.full_name, email: data.email, is_superuser: data.is_superuser === true };
};

export const requestPasswordRecovery = async (email: string, signal?: AbortSignal) => {
  const { data } = await api.post<{ message: string }>("/auth/password-recovery", { email: email.trim() }, { signal });
  return data;
};

export const verifyEmail = async (token: string) => {
  const { data } = await api.post<{ message: string }>("/auth/verify-email", { token });
  return data;
};

export const resendVerification = async (email: string, signal?: AbortSignal) => {
  const { data } = await api.post<{ message: string }>("/auth/verify-email/resend", { email: email.trim() }, { signal });
  return data;
};

export const resetPassword = async (token: string, newPassword: string, signal?: AbortSignal) => {
  const { data } = await api.post<{ message: string }>("/auth/reset-password/", { token, new_password: newPassword }, { signal });
  return data;
};

export const authErrorMessage = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "We couldn’t reach the server. Check your connection and try again.";
    if (error.response.status === 429) return "Too many attempts. Please wait a minute and try again.";
    const detail = error.response.data?.detail;
    if (error.response.status < 500 && typeof detail === "string") return detail;
    if (error.response.status === 422) return "Check your details. Your password must be between 8 and 128 characters.";
  }
  return error instanceof Error && !axios.isAxiosError(error)
    ? error.message
    : "Something went wrong. Please try again.";
};
