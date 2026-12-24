import { removeFromSession, storeInSession } from "./session";

const API = import.meta.env.VITE_BACKEND_URL ?? '';

export const saveTripOffline = async (tripId: string, token: string) => {
  storeInSession('currentTripId', tripId);
  try {
    await fetch(`${API}/api/v1/user/trips/${tripId}`, {
      headers: { Authorization: `Bearer ${token}`},
    })
  } catch {}
}

export const clearUserData = async () => {
  removeFromSession("currentTripId")
  if ('caches' in window) await caches.delete('user-data')
}