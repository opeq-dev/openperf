import { IconChevronRight } from "@tabler/icons-react";
import { cn } from "cn";
import type { ReactNode } from "react";

import { LIST_ITEM_CLASS } from "@/components/docs-list";

interface EnvVarsMoreProps {
  children: ReactNode;
  title: string;
}

export const EnvVarsMore = ({ children, title }: EnvVarsMoreProps) => (
  <details className={cn(LIST_ITEM_CLASS, "group p-0")}>
    <summary
      className={cn(
        "flex cursor-pointer list-none items-center gap-1.5 rounded-md px-3 py-2 font-semibold text-fd-muted-foreground",
        "hover:text-fd-foreground",
        "[&::-webkit-details-marker]:hidden",
      )}
    >
      <IconChevronRight className={cn("size-4 transition-transform", "group-open:rotate-90")} />
      {title}
    </summary>
    <div className="flex flex-col">{children}</div>
  </details>
);
