import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export interface KbdProps extends HTMLAttributes<HTMLElement> {}

export const Kbd = ({ className, ...props }: KbdProps) => (
  <kbd
    {...props}
    className={cn(
      "inline-flex h-4.5 min-w-4.5 shrink-0 items-center justify-center rounded-xs bg-control px-1 font-sans text-body-sm font-medium",
      className,
    )}
    data-slot="kbd"
  />
);
