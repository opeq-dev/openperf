import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const SectionTitle = ({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) => (
  <h2 {...props} className={cn("text-body-md font-semibold", className)} data-slot="section-title">
    {children}
  </h2>
);
