import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const SectionRoot = ({ className, ...props }: HTMLAttributes<HTMLElement>) => (
  <section {...props} className={cn("flex flex-col gap-2", className)} data-slot="section" />
);
