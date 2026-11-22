import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const BlockRoot = ({ className, ...props }: HTMLAttributes<HTMLElement>) => (
  <section {...props} className={cn("flex min-w-0 flex-col gap-2", className)} data-slot="block" />
);
