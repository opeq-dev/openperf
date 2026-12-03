import { IconChevronRight } from "@tabler/icons-react";
import { cn } from "cn";
import type { ReactNode } from "react";

interface EnvVarsMoreProps {
  children: ReactNode;
  title: string;
}

export const EnvVarsMore = ({ children, title }: EnvVarsMoreProps) => (
  <details className="group">
    <summary
      className={cn(
        "flex cursor-pointer list-none items-center gap-1.5 px-4 py-2.5 font-semibold text-fd-muted-foreground",
        "text-[0.8125rem]",
        "hover:text-fd-foreground",
        "[&::-webkit-details-marker]:hidden",
      )}
    >
      <IconChevronRight className={cn("size-4 transition-transform", "group-open:rotate-90")} />
      {title}
    </summary>
    <div className="divide-y border-t">{children}</div>
  </details>
);
