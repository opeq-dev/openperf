import { cn } from "../tailwind";

export const overlayPositionerClassName = "z-50 outline-none";

export const overlayPopupClassName = cn(
  "flex flex-col gap-px rounded-lg bg-overlay p-1 text-body-md text-default shadow-popover duration-150 ease-out-smooth outline-none",
  "origin-(--transform-origin)",
  "transition-[scale,opacity]",
  "data-starting-style:scale-98",
  "data-starting-style:opacity-0",
  "data-ending-style:scale-98",
  "data-ending-style:opacity-0",
);

export const overlayGroupLabelClassName = "px-2 pt-2 pb-1 text-body-md font-medium text-subtle";

export const overlaySeparatorClassName = "mx-2 my-0.5 h-px bg-control-pressed";
