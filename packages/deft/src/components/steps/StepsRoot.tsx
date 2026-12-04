import type { OlHTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const StepsRoot = ({ className, ...props }: OlHTMLAttributes<HTMLOListElement>) => (
  <ol
    {...props}
    className={cn("flex min-w-0 flex-col gap-3 text-body-md", "[counter-reset:step]", className)}
    data-slot="steps"
  />
);
