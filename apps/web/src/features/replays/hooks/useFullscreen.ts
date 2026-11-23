import { useSyncExternalStore } from "react";

const subscribe = (notify: () => void) => {
  document.addEventListener("fullscreenchange", notify);

  return () => document.removeEventListener("fullscreenchange", notify);
};

export const useFullscreen = (element: HTMLElement | null) => {
  return {
    active: useSyncExternalStore(
      subscribe,
      () => document.fullscreenElement !== null,
      () => false,
    ),
    toggle: () => {
      void (document.fullscreenElement ? document.exitFullscreen() : element?.requestFullscreen());
    },
  };
};
