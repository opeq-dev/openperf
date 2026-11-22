import { tv } from "../../libs/tailwind";

export const menuItemStyles = tv({
  slots: {
    base: [
      "group/menu-item flex shrink-0 cursor-pointer items-center gap-2 rounded-sm px-2 text-start text-body-md text-default outline-none select-none",
      "data-highlighted:bg-control-hover",
      "data-disabled:pointer-events-none",
      "data-disabled:opacity-50",
      "[&_.tabler-icon]:size-3.5",
      "[&_.tabler-icon]:shrink-0",
    ],
    icon: "text-icon",
    label: "flex min-w-0 flex-1 flex-col",
    description: "text-body-md text-muted",
    trailing: "ml-auto flex shrink-0 items-center gap-1 pl-2 text-body-md text-subtle tabular-nums",
  },
  variants: {
    size: {
      sm: { base: "min-h-control-sm" },
      md: { base: "min-h-control-md py-1" },
    },
    tone: {
      default: { base: "[&_[data-slot=menu-item-content]_.tabler-icon]:text-icon" },
      danger: {
        base: ["text-danger", "[&_[data-slot=menu-item-content]_.tabler-icon]:text-danger"],
      },
    },
  },
  defaultVariants: {
    size: "md",
    tone: "default",
  },
});
