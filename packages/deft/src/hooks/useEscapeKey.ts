import { useEffect } from "react";

export interface UseEscapeKeyParams {
  enabled: boolean;
  onEscape: () => void;
}

export const useEscapeKey = ({ enabled, onEscape }: UseEscapeKeyParams) => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (enabled && event.key === "Escape" && !event.isComposing && !event.defaultPrevented) {
        onEscape();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [enabled, onEscape]);
};
