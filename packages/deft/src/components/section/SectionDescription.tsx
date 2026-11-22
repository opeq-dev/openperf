import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const SectionDescription = ({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) => (
  <p
    {...props}
    className={cn("basis-full text-body-md text-pretty text-muted", className)}
    data-slot="section-description"
  />
);
