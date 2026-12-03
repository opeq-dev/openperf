import { cn } from "cn";
import type { ReactNode } from "react";

interface MetricProps {
  children?: ReactNode;
  formula?: string;
  title: string;
}

export const Metric = ({ children, formula, title }: MetricProps) => (
  <div className={cn("flex flex-col gap-1 rounded-xl border bg-fd-card px-4 py-3", "[&_p]:my-0")}>
    <span className="font-semibold text-fd-foreground">{title}</span>
    {children && <div className="text-fd-foreground/75">{children}</div>}
    {formula && <code className={cn("mt-1 self-start", "text-[0.8125rem]")}>{formula}</code>}
  </div>
);
