// What this device shares with the HiAccount. Each choice is kept on the
// device, so one device can opt out without changing the others.
import { useSyncExternalStore } from "react";

const KEYS = {
  appearance: "hiosSyncEnabled", // the name it had when it was the only one
  accessibility: "hiosSyncAccessibility",
  home: "hiosSyncHome",
  weather: "hiosSyncWeather",
};
const CHANGED = "hiosSyncChanged";

export const isSynced = (id) => localStorage.getItem(KEYS[id]) !== "false";

const subscribe = (listener) => {
  window.addEventListener(CHANGED, listener);
  return () => window.removeEventListener(CHANGED, listener);
};

export function useSynced(id) {
  const on = useSyncExternalStore(subscribe, () => isSynced(id));
  const set = (next) => {
    localStorage.setItem(KEYS[id], String(next));
    window.dispatchEvent(new Event(CHANGED));
  };
  return [on, set];
}
