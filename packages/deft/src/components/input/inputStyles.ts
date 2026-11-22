import { tv } from "../../libs/tailwind";

export const inputStyles = tv({
  slots: {
    wrapper: [
      "group/input flex h-control-md w-full cursor-text items-center gap-2 rounded-sm border border-subtle px-2.5 transition-colors duration-150",
      "focus-within:bg-default",
      "focus-within:border-field",
      "has-[[data-invalid]]:ring-1",
      "has-[[data-invalid]]:ring-danger",
      "has-[:disabled]:pointer-events-none",
      "has-[:disabled]:opacity-50",
    ],
    control: [
      "size-full min-w-0 appearance-none truncate border-0 bg-transparent text-body-md text-default outline-none",
      "placeholder:text-placeholder",
      "[&::-webkit-search-cancel-button]:hidden",
    ],
    icon: "size-4 shrink-0 text-icon",
    prefix: "-mr-2 shrink-0 text-body-md text-muted select-none",
  },
  variants: {
    variant: {
      default: { wrapper: "bg-control" },
      field: { wrapper: "bg-field" },
    },
    font: {
      sans: {},
      mono: { control: "font-mono text-code", prefix: "font-mono text-code" },
    },
  },
  defaultVariants: {
    variant: "default",
    font: "sans",
  },
});
