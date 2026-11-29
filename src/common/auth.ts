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

export const login = async (email: string, password: string, signal?: AbortSignal) => {
  const form = new URLSearchParams({ username: email.trim(), password });
  const { data } = await api.post<{ access_token: string }>("/auth/login/access-token", form, { signal });
  const user = await getCurrentUser(data.access_token, signal);
  return { token: data.access_token, user };
};

export const register = async (fullName: string, email: string, password: string, signal?: AbortSignal) => {
  await api.post("/auth/sign-up", { full_name: fullName.trim(), email: email.trim(), password }, { signal });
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
