export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

type ThemeState = { preference: ThemePreference; resolvedTheme: ResolvedTheme };

const storageKey = "hitch-hiker-theme";
const listeners = new Set<() => void>();
const serverState: ThemeState = { preference: "system", resolvedTheme: "light" };
let media: MediaQueryList | null = null;
let initialized = false;

const readPreference = (): ThemePreference => {
  try {
    const value = window.localStorage.getItem(storageKey);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
};

const resolveTheme = (preference: ThemePreference): ResolvedTheme => {
  if (preference !== "system") return preference;
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

let state: ThemeState = { preference: readPreference(), resolvedTheme: "light" };
state = { ...state, resolvedTheme: resolveTheme(state.preference) };

const applyTheme = (preference: ThemePreference) => {
  const resolvedTheme = resolveTheme(preference);
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.style.colorScheme = resolvedTheme;
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute("content", resolvedTheme === "dark" ? "#111111" : "#F4F6F5");
  }
  if (state.preference === preference && state.resolvedTheme === resolvedTheme) return;
  state = { preference, resolvedTheme };
  listeners.forEach((listener) => listener());
};

export const initializeTheme = () => {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  media = window.matchMedia?.("(prefers-color-scheme: dark)") ?? null;
  applyTheme(state.preference);
  media?.addEventListener("change", () => {
    if (state.preference === "system") applyTheme("system");
  });
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey || event.key === null) applyTheme(readPreference());
  });
};

export const setThemePreference = (preference: ThemePreference) => {
  initializeTheme();
  try {
    window.localStorage.setItem(storageKey, preference);
  } catch {
    // The current tab can still switch themes when browser storage is unavailable.
  }
  applyTheme(preference);
};

export const subscribeToTheme = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
export const getThemeState = () => state;
export const getServerThemeState = () => serverState;
