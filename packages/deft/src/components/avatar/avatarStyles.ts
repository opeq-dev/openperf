import { tv } from "../../libs/tailwind";

export const avatarStyles = tv({
  slots: {
    root: "inline-flex shrink-0 items-center justify-center overflow-hidden font-semibold select-none",
    image: "size-full object-cover",
    fallback: "flex size-full items-center justify-center",
  },
  variants: {
    shape: {
      circle: { root: "rounded-full" },
      square: { root: "" },
    },
    size: {
      xs: { root: ["size-4", "text-[9px]", "[&_.tabler-icon]:size-2.75"] },
      sm: { root: ["size-4.5", "text-[10px]", "[&_.tabler-icon]:size-3"] },
      md: { root: ["size-5", "text-[10px]", "[&_.tabler-icon]:size-3"] },
      lg: { root: ["size-5.5", "text-[10px]", "[&_.tabler-icon]:size-3.5"] },
      xl: { root: ["size-10", "text-heading-sm", "[&_.tabler-icon]:size-5"] },
    },
    tone: {
      neutral: { root: "bg-control-hover text-secondary" },
      accent: { root: "bg-accent text-on-accent" },
      inverse: { root: "bg-inverse text-on-inverse" },
      raised: { root: "bg-default text-default shadow-raised" },
      red: { root: "bg-hue-red text-hue-red" },
      orange: { root: "bg-hue-orange text-hue-orange" },
      amber: { root: "bg-hue-amber text-hue-amber" },
      green: { root: "bg-hue-green text-hue-green" },
      teal: { root: "bg-hue-teal text-hue-teal" },
      blue: { root: "bg-hue-blue text-hue-blue" },
      violet: { root: "bg-hue-violet text-hue-violet" },
      pink: { root: "bg-hue-pink text-hue-pink" },
    },
  },
  compoundVariants: [
    { shape: "square", size: "xs", class: { root: "rounded-[4px]" } },
    { shape: "square", size: ["sm", "md"], class: { root: "rounded-xs" } },
    { shape: "square", size: "lg", class: { root: "rounded-sm" } },
    { shape: "square", size: "xl", class: { root: "rounded-lg" } },
  ],
  defaultVariants: {
    shape: "circle",
    size: "lg",
    tone: "neutral",
  },
});
