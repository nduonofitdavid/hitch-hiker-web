import axios from "axios";

const backend = (import.meta.env.vite_backend_url ?? import.meta.env.VITE_BACKEND_URL ?? "").replace(/\/+$/, "");
const version = (import.meta.env.vite_backend_version ?? import.meta.env.VITE_BACKEND_VERSION ?? "/api/v1").replace(/^\/+|\/+$/g, "");

export const api = axios.create({ baseURL: `${backend}/${version}`, timeout: 15000 });

export const authorization = () => ({ Authorization: `Bearer ${localStorage.getItem("auth_token") ?? ""}` });

export const apiErrorMessage = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "We couldn’t reach the server. Please try again.";
    if (error.response.status === 401) return "Your session has expired. Please sign in again.";
    if (error.response.status === 429) return "Please wait a minute before trying again.";
    const detail = error.response.data?.detail;
    if (error.response.status < 500 && typeof detail === "string") return detail;
  }
  return error instanceof Error && !axios.isAxiosError(error) ? error.message : "Something went wrong. Please try again.";
};
