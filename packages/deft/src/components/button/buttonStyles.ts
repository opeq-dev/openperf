import { tv } from "../../libs/tailwind";

export const buttonStyles = tv({
  base: [
    "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 font-medium text-nowrap transition-colors duration-150 outline-none select-none",
    "focus-visible:ring-2",
    "focus-visible:ring-accent",
    "focus-visible:ring-offset-1",
    "focus-visible:ring-offset-ground",
    "disabled:pointer-events-none",
    "disabled:opacity-50",
  ],
  slots: {
    label: "inline-flex items-center gap-1.5",
  },
  variants: {
    variant: {
      default: {
        base: [
          "border border-subtle bg-control text-secondary",
          "hover:bg-control-pressed",
          "hover:text-default",
          "[&_.tabler-icon]:text-icon",
          "[&_[data-slot=kbd]]:bg-default",
        ],
      },
      field: {
        base: [
          "border border-subtle bg-field text-secondary",
          "hover:bg-control-hover",
          "hover:text-default",
          "[&_.tabler-icon]:text-icon",
          "[&_[data-slot=kbd]]:bg-default",
        ],
      },
      primary: {
        base: [
          "bg-accent text-on-accent",
          "hover:bg-accent-hover",
          "[&_[data-slot=kbd]]:bg-(--fg-on-emphasis)/20",
          "[&_[data-slot=kbd]]:text-on-accent",
        ],
      },
      danger: {
        base: ["bg-danger-muted text-danger", "hover:text-danger-emphasis"],
      },
      ghost: {
        base: [
          "bg-transparent text-secondary",
          "hover:bg-control-hover",
          "hover:text-default",
          "[&_.tabler-icon]:text-icon",
        ],
      },
    },
    size: {
      inline: { base: ["rounded-xs py-0.75 pr-0.5 pl-1", "[&_.tabler-icon]:size-[1em]"] },
      xs: {
        base: ["h-control-xs rounded-xs pr-0.5 pl-1 text-body-md", "[&_.tabler-icon]:size-3.5"],
      },
      sm: { base: ["h-control-sm rounded-sm px-2 text-body-md", "[&_.tabler-icon]:size-4"] },
      md: { base: ["h-control-md rounded-sm px-2.5 text-body-md", "[&_.tabler-icon]:size-4"] },
    },
    shape: {
      rect: { base: "" },
      pill: { base: "rounded-full" },
      square: { base: "aspect-square px-0" },
    },
    loading: {
      true: { base: "pointer-events-none" },
    },
  },
  compoundVariants: [{ size: "inline", class: { base: "text-default" } }],
  defaultVariants: {
    variant: "default",
    size: "md",
    shape: "rect",
  },
});
