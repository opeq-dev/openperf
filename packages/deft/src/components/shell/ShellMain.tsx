import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const ShellMain = ({ className, ...props }: HTMLAttributes<HTMLElement>) => (
  <main
    {...props}
    className={cn("relative isolate flex min-w-0 flex-1 flex-col", className)}
    data-slot="shell-main"
  />
);
