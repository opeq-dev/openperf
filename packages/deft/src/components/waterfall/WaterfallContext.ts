import { createContext } from "react";

export interface WaterfallContextValue {
  activeId: string | undefined;
  density: "flat" | "tree";
  duration: number;
  moveFocus: (id: string, step: number) => boolean;
  registerRow: (id: string, element: HTMLDivElement) => () => void;
  setActiveId: (id: string) => void;
  ticks: number[];
  timelineWidth: number;
}

export const WaterfallContext = createContext<WaterfallContextValue>({
  activeId: undefined,
  density: "tree",
  duration: 1,
  moveFocus: () => false,
  registerRow: () => () => {},
  setActiveId: () => {},
  ticks: [],
  timelineWidth: 0,
});
