import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const ListDescription = ({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) => (
  <p
    {...props}
    className={cn("text-body-sm text-pretty wrap-anywhere text-muted", className)}
    data-slot="list-description"
  />
);
