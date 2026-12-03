import { cn } from "cn";
import type { ReactNode } from "react";

import { LIST_ITEM_CLASS } from "@/components/docs-list";

interface StateProps {
  children?: ReactNode;
  label: string;
  tone?: "critical" | "info" | "neutral" | "success" | "warning";
}

export const State = ({ children, label, tone = "neutral" }: StateProps) => (
  <div className={cn(LIST_ITEM_CLASS, "flex gap-x-3 gap-y-0.5", "max-sm:flex-col")}>
    <span
      className={cn(
        "inline-flex w-28 shrink-0 items-baseline gap-2 font-semibold",
        tone === "critical" && "text-fd-danger",
        tone === "warning" && "text-fd-warning",
        tone === "info" && "text-fd-primary",
        (tone === "success" || tone === "neutral") && "text-fd-foreground/85",
      )}
    >
      <span
        aria-hidden={true}
        className={cn(
          "size-1.5 shrink-0 -translate-y-0.5 rounded-full",
          tone === "critical" && "bg-fd-danger",
          tone === "warning" && "bg-fd-warning",
          tone === "info" && "bg-fd-primary",
          tone === "success" && "bg-fd-success",
          tone === "neutral" && "bg-fd-muted-foreground/60",
        )}
      />
      {label}
    </span>
    {children && <div className="min-w-0 flex-1 text-fd-foreground/80">{children}</div>}
  </div>
);
