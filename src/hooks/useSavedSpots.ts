import { useMemo, useSyncExternalStore } from "react";
import { parseSpots, readSpots, subscribeToSpots, updateSpots, withRecent, withSavedToggled, withSpot } from "../common/savedSpots";
import type { Endpoint } from "../interfaces/transit";
import useAuth from "./useAuth";

export const useSavedSpots = () => {
  const { user } = useAuth();
  const userId = user?.id ?? "";
  const stored = useSyncExternalStore(subscribeToSpots, () => readSpots(userId), () => null);
  const spots = useMemo(() => parseSpots(stored), [stored]);

  return {
    spots,
    addRecent: (spot: Endpoint) => updateSpots(userId, (current) => withRecent(current, spot)),
    clearRecent: () => updateSpots(userId, (current) => ({ ...current, recent: [] })),
    toggleSaved: (spot: Endpoint) => updateSpots(userId, (current) => withSavedToggled(current, spot)),
    setSpot: (slot: "home" | "work", spot: Endpoint) => updateSpots(userId, (current) => withSpot(current, slot, spot)),
  };
};
