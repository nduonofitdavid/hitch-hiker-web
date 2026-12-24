import { useSyncExternalStore } from "react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt: () => Promise<void>;
}

let installEvent: BeforeInstallPromptEvent | null = null;

const listeners = new Set<() => void>();

const setEvent = (e: BeforeInstallPromptEvent | null): void => {
  installEvent = e;
  listeners.forEach((listener) => listener());
};

// The browser fires this when the app can be installed
window.addEventListener("beforeinstallprompt", (e: Event) => {
  e.preventDefault();
  setEvent(e as BeforeInstallPromptEvent);
});

window.addEventListener("appinstalled", () => setEvent(null));

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export default function InstallButton(): React.JSX.Element | null {
  const event = useSyncExternalStore(subscribe, () => installEvent);
  if (!event) return null;

  const install = async (): Promise<void> => {
    await event.prompt();
    setEvent(null);
  };

  return <button onClick={install}>Install app</button>;
}
