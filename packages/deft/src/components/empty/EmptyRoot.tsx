import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export interface EmptyProps extends HTMLAttributes<HTMLDivElement> {
  size?: "md" | "sm";
}

export const Empty = ({ className, size = "md", ...props }: EmptyProps) => (
  <div
    {...props}
    className={cn(
      "flex flex-col items-center justify-center gap-1.5 px-6 text-center text-body-md",
      size === "sm" ? "py-8" : "py-20",
      className,
    )}
    data-slot="empty"
  />
);
