import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const DialogBody = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn("flex min-h-0 flex-col gap-4 overflow-y-auto px-5 py-3", className)}
    data-slot="dialog-body"
  />
);
