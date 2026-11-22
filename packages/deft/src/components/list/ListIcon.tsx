import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export interface ListIconProps extends HTMLAttributes<HTMLSpanElement> {
  shape?: "circle" | "square";
  variant?: "plain" | "tile";
}

export const ListIcon = ({
  className,
  shape = "square",
  variant = "plain",
  ...props
}: ListIconProps) => (
  <span
    {...props}
    className={cn(
      "flex shrink-0 items-center text-icon",
      "[&_.tabler-icon]:size-4",
      variant === "tile" &&
        cn(
          "size-7 justify-center overflow-hidden bg-default ring-1 ring-inset",
          "ring-(--border-subtle)",
          shape === "circle" ? "rounded-full" : "rounded-[7px]",
          "[&>svg]:size-4",
          "[&>[data-slot=avatar]]:size-full",
          "[&>[data-slot=avatar]]:text-body-sm",
        ),
      className,
    )}
    data-slot="list-icon"
    data-variant={variant}
  />
);
