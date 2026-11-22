import type { ComponentProps } from "react";

import { cn } from "@/libs/tailwind";

export const EmptyValue = ({ className, ...props }: ComponentProps<"span">) => (
  <span className={cn("text-subtle", className)} {...props}>
    —
  </span>
);
