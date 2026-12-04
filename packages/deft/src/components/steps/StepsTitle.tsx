import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const StepsTitle = ({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) => (
  <p {...props} className={cn("font-medium text-default", className)} data-slot="steps-title" />
);
