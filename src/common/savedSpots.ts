import type { Endpoint } from "../interfaces/transit";

export interface SavedSpots {
  home: Endpoint | null;
  work: Endpoint | null;
  saved: Endpoint[];
  recent: Endpoint[];
}

export const emptySpots: SavedSpots = { home: null, work: null, saved: [], recent: [] };

const RECENT_LIMIT = 8;
const listeners = new Set<() => void>();
const storageKey = (userId: string) => `hh_spots_${userId}`;

const isEndpoint = (value: unknown): value is Endpoint => {
  const spot = value as Endpoint | null;
  return typeof spot === "object" && spot !== null && typeof spot.name === "string" && Number.isFinite(spot.latitude) && Number.isFinite(spot.longitude);
};

export const parseSpots = (stored: string | null): SavedSpots => {
  if (!stored) return emptySpots;
  try {
    const value = JSON.parse(stored) as Partial<SavedSpots> | null;
    const list = (items: unknown) => Array.isArray(items) ? items.filter(isEndpoint) : [];
    return {
      home: isEndpoint(value?.home) ? value.home : null,
      work: isEndpoint(value?.work) ? value.work : null,
      saved: list(value?.saved),
      recent: list(value?.recent),
    };
  } catch {
    return emptySpots;
  }
};

export const sameSpot = (a: Endpoint, b: Endpoint) =>
  a.id && b.id ? a.kind === b.kind && a.id === b.id : a.latitude === b.latitude && a.longitude === b.longitude;

// Only what is needed to show the spot again and plan a trip to it.
const compact = ({ kind, id, name, latitude, longitude }: Endpoint): Endpoint => ({ kind, id, name, latitude, longitude });

export const withRecent = (spots: SavedSpots, spot: Endpoint): SavedSpots => ({
  ...spots,
  recent: [compact(spot), ...spots.recent.filter((item) => !sameSpot(item, spot))].slice(0, RECENT_LIMIT),
});

export const withSavedToggled = (spots: SavedSpots, spot: Endpoint): SavedSpots => ({
  ...spots,
  saved: spots.saved.some((item) => sameSpot(item, spot))
    ? spots.saved.filter((item) => !sameSpot(item, spot))
    : [compact(spot), ...spots.saved],
});

export const withSpot = (spots: SavedSpots, slot: "home" | "work", spot: Endpoint): SavedSpots => ({ ...spots, [slot]: compact(spot) });

/* The backend has nowhere to keep these yet, so they stay on this device, one record per account. */
export const readSpots = (userId: string) => {
  try { return localStorage.getItem(storageKey(userId)); } catch { return null; }
};

export const updateSpots = (userId: string, change: (spots: SavedSpots) => SavedSpots) => {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(change(parseSpots(readSpots(userId)))));
  } catch { /* Storage can be full or switched off. Planning still works without it. */ }
  listeners.forEach((listener) => listener());
};

export const subscribeToSpots = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};
