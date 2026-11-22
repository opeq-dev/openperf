import { IconChevronRight } from "@tabler/icons-react";
import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const ListChevron = ({ className, ...props }: HTMLAttributes<HTMLSpanElement>) => (
  <span
    {...props}
    aria-hidden={true}
    className={cn(
      "flex shrink-0 text-subtle duration-150",
      "transition-[color,translate]",
      "group-hover/list-item:translate-x-0.5",
      "group-hover/list-item:text-secondary",
      "[&_.tabler-icon]:size-4",
      className,
    )}
    data-slot="list-chevron"
  >
    <IconChevronRight />
  </span>
);
