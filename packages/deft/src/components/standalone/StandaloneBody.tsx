import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const StandaloneBody = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div {...props} className={cn("flex flex-col gap-5", className)} data-slot="standalone-body" />
);
