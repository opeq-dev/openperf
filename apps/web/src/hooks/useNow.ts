import { useSyncExternalStore } from "react";

const TICK = 60_000;
const listeners = new Set<() => void>();
let now = Date.now();
let timer: ReturnType<typeof setInterval> | undefined;

const tick = () => {
  now = Date.now();
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  if (!timer) {
    now = Date.now();
    timer = setInterval(tick, TICK);
  }

  return () => {
    listeners.delete(listener);

    if (listeners.size === 0) {
      clearInterval(timer);
      timer = undefined;
    }
  };
};

const getSnapshot = () => now;

const getServerSnapshot = () => (typeof window === "undefined" ? Date.now() : now);

export const useNow = () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
