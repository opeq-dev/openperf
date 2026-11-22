import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const BlockTitle = ({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) => (
  <h2 {...props} className={cn("text-body-md font-semibold", className)} data-slot="block-title">
    {children}
  </h2>
);
