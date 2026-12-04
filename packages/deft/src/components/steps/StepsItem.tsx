import type { LiHTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const StepsItem = ({ children, className, ...props }: LiHTMLAttributes<HTMLLIElement>) => (
  <li
    {...props}
    className={cn(
      "grid items-center gap-x-2.5 gap-y-1.5",
      "grid-cols-[auto_minmax(0,1fr)]",
      "[counter-increment:step]",
      className,
    )}
    data-slot="steps-item"
  >
    <span
      aria-hidden={true}
      className={cn(
        "flex size-5 items-center justify-center rounded-full bg-control text-body-sm font-medium text-secondary tabular-nums",
        "before:content-[counter(step)]",
      )}
      data-slot="steps-marker"
    />
    {children}
  </li>
);
