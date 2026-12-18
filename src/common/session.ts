import axios from "axios";

export const lookInSession = (key: string): string | null => {
  return localStorage.getItem(key);
}

export const storeInSession = (item: string, key: string): void => {
  localStorage.setItem(key, item);
}

export const clearSession = (): void => {
  localStorage.clear();
}

export const removeFromSession = (key: string): void => {
  localStorage.removeItem(key);
}

// Ignore anonymous requests and late failures belonging to an older session.
export const isSessionRejected = (error: unknown, token: string | null): boolean => {
  if (!token || !axios.isAxiosError(error) || axios.AxiosHeaders.from(error.config?.headers).get("Authorization") !== `Bearer ${token}`) return false;
  return error.response?.status === 401 || (error.response?.status === 403 && error.response.data?.detail === "Inactive user");
};
