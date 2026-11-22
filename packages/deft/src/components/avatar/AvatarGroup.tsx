import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const AvatarGroup = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn(
      "flex items-center",
      "[&>[data-slot=avatar]]:ring-2",
      "[&>[data-slot=avatar]]:ring-ground",
      "[&>[data-slot=avatar]:not(:first-child)]:-ml-1.25",
      className,
    )}
    data-slot="avatar-group"
  />
);
