import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);

  observer.observe(document.documentElement, { attributeFilter: ["class"] });

  return () => {
    observer.disconnect();
  };
};

const getSnapshot = (): "dark" | "light" => {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
};

const getServerSnapshot = () => undefined;

export const useDocsTheme = () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
