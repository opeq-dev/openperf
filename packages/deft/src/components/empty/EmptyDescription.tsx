import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const EmptyDescription = ({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) => (
  <p {...props} className={cn("max-w-sm text-muted", className)} data-slot="empty-description" />
);
