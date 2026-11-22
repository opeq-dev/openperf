import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const ListEmpty = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn(
      "flex flex-col items-center justify-center gap-1.5 px-6 py-8 text-center text-body-md",
      className,
    )}
    data-slot="list-empty"
  />
);
