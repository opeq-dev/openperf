import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const DialogFooter = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn("flex items-center justify-end gap-2 px-5 pt-2 pb-5", className)}
    data-slot="dialog-footer"
  />
);
