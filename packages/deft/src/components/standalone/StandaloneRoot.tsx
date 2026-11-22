import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const StandaloneRoot = ({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn(
      "relative isolate flex min-h-svh flex-col items-center overflow-x-clip bg-inset px-3 pt-14 pb-30",
      "md:px-5",
      "md:pt-18",
      "md:pb-35",
      className,
    )}
    data-slot="standalone"
  >
    <div className="flex w-full max-w-105 flex-col gap-4">{children}</div>
  </div>
);
