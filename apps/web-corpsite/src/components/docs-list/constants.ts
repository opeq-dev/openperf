import { cn } from "cn";

export const LIST_CLASS = "my-6 flex flex-col rounded-lg border bg-fd-card p-1";

export const LIST_ITEM_CLASS = cn(
  "relative rounded-md px-3 py-2",
  "[&+&]:before:absolute",
  "[&+&]:before:inset-x-3",
  "[&+&]:before:top-0",
  "[&+&]:before:h-px",
  "[&+&]:before:bg-fd-border",
  "[&_p]:my-0",
);
