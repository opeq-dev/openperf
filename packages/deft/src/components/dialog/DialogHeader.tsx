import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const DialogHeader = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn("flex flex-col gap-1 px-5 pt-5 pr-12 pb-2", className)}
    data-slot="dialog-header"
  />
);
