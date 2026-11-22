import { tv } from "../../libs/tailwind";

export const sidebarItemStyles = tv({
  base: [
    "flex h-control-md min-w-0 shrink-0 cursor-pointer items-center gap-2.5 rounded-sm px-2.5 text-left text-body-md font-medium text-secondary outline-none",
    "hover:bg-control-hover",
    "focus-visible:ring-2",
    "focus-visible:ring-accent",
    "focus-visible:ring-inset",
    "data-active:bg-selected",
    "data-active:text-default",
    "[&>.tabler-icon]:size-4",
    "[&>.tabler-icon]:shrink-0",
    "[&>.tabler-icon]:text-icon",
    "data-active:[&>.tabler-icon]:text-default",
  ],
  variants: {
    ariaCurrent: {
      true: [
        "aria-[current=page]:bg-selected",
        "aria-[current=page]:text-default",
        "aria-[current=page]:[&>.tabler-icon]:text-default",
      ],
    },
    level: {
      0: "",
      1: "pl-9 text-muted",
      2: "pl-12 text-muted",
    },
    parent: {
      true: ["text-default", "[&>.tabler-icon]:text-default"],
    },
  },
  defaultVariants: {
    level: 0,
  },
});
