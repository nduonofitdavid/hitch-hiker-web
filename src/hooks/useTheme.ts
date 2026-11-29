import { useSyncExternalStore } from "react";
import { getServerThemeState, getThemeState, setThemePreference, subscribeToTheme } from "../common/theme";

export const useTheme = () => ({
  ...useSyncExternalStore(subscribeToTheme, getThemeState, getServerThemeState),
  setPreference: setThemePreference,
});
