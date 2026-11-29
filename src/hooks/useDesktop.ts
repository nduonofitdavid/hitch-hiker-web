import { useSyncExternalStore } from "react";

const subscribe = (callback: () => void) => {
  const media = window.matchMedia("(min-width: 760px)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
};
const snapshot = () => window.matchMedia("(min-width: 760px)").matches;

export const useDesktop = () => useSyncExternalStore(subscribe, snapshot, () => true);
