import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export interface SkeletonProps extends HTMLAttributes<HTMLSpanElement> {}

export const Skeleton = ({ className, ...props }: SkeletonProps) => (
  <span
    aria-hidden={true}
    {...props}
    className={cn("block rounded-sm bg-control", "motion-safe:animate-pulse", className)}
    data-slot="skeleton"
  />
);
