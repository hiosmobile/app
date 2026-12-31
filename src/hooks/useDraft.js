// Works like useState, but the value is kept when a form is closed, so
// switching tabs or pages doesn't throw away what was typed. It lives in
// memory only (nothing is written to the device) and is separate per user.
import { useCallback, useState, useSyncExternalStore } from "react";
import { useAuth } from "../AuthContext";

const drafts = new Map();
const listeners = new Set();

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useDraft(name, initialValue) {
  const { currentUser } = useAuth();
  const key = `${currentUser?.uid || "guest"}:${name}`;
  const [initial] = useState(initialValue);
  const value = useSyncExternalStore(subscribe, () =>
    drafts.has(key) ? drafts.get(key) : initial
  );

  // Writes straight to the store, so a send that finishes after the form has
  // been closed is still recorded
  const setValue = useCallback(
    (next) => {
      const previous = drafts.has(key) ? drafts.get(key) : initial;
      drafts.set(key, typeof next === "function" ? next(previous) : next);
      listeners.forEach((listener) => listener());
    },
    [key, initial]
  );

  return [value, setValue];
}
