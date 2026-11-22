import { tv } from "../../libs/tailwind";

export const calloutStyles = tv({
  slots: {
    root: "flex flex-col gap-0.5 rounded-md px-3 py-2.5 text-body-md text-default",
    heading: "font-semibold",
  },
  variants: {
    tone: {
      neutral: { root: "bg-control", heading: "text-default" },
      warning: { root: "bg-warning-muted", heading: "text-warning" },
      danger: { root: "bg-danger-muted", heading: "text-danger-emphasis" },
    },
  },
  defaultVariants: {
    tone: "neutral",
  },
});
