import { cn } from "cn";
import type { ReactNode } from "react";

interface StateProps {
  children?: ReactNode;
  label: string;
  tone?: "critical" | "info" | "neutral" | "success" | "warning";
}

export const State = ({ children, label, tone = "neutral" }: StateProps) => (
  <div className={cn("grid gap-x-4 gap-y-1 py-1.5", "sm:grid-cols-[8rem_1fr]", "[&_p]:my-0")}>
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 self-start justify-self-start rounded-full px-2.5 font-semibold",
        "text-[0.8125rem]",
        "before:size-1.5",
        "before:rounded-full",
        "before:bg-current",
        tone === "critical" && cn("bg-red-500/10 text-red-600", "dark:text-red-400"),
        tone === "warning" && cn("bg-amber-500/10 text-amber-600", "dark:text-amber-400"),
        tone === "success" && cn("bg-emerald-500/10 text-emerald-600", "dark:text-emerald-400"),
        tone === "info" && cn("bg-blue-500/10 text-blue-600", "dark:text-blue-400"),
        tone === "neutral" && "bg-fd-muted text-fd-muted-foreground",
      )}
    >
      {label}
    </span>
    {children && <div>{children}</div>}
  </div>
);
