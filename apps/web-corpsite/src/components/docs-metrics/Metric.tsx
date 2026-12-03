import { cn } from "cn";
import type { ReactNode } from "react";

import { LIST_ITEM_CLASS } from "@/components/docs-list";

interface MetricProps {
  children?: ReactNode;
  formula?: string;
  title: string;
}

export const Metric = ({ children, formula, title }: MetricProps) => (
  <div className={cn(LIST_ITEM_CLASS, "flex flex-col gap-0.5")}>
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
      <span className="font-semibold text-fd-foreground">{title}</span>
      {formula && <code>{formula}</code>}
    </div>
    {children && <div className="text-fd-foreground/70">{children}</div>}
  </div>
);
