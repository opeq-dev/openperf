import { cn } from "cn";
import type { ReactNode } from "react";

import { LIST_ITEM_CLASS } from "@/components/docs-list";

interface EnvVarProps {
  children?: ReactNode;
  default?: string;
  name: string;
  required?: boolean;
  services?: string;
}

export const EnvVar = ({
  children,
  default: defaultValue,
  name,
  required,
  services,
}: EnvVarProps) => (
  <div className={cn(LIST_ITEM_CLASS, "flex flex-col gap-0.5")}>
    <div className="flex flex-wrap items-center gap-2">
      <span className={cn("font-mono font-medium text-fd-foreground", "text-[0.8125rem]")}>
        {name}
      </span>
      {required && (
        <span
          className={cn(
            "inline-flex h-4.5 items-center bg-fd-muted px-1.5 text-xs font-semibold text-fd-foreground/80",
            "rounded-[5px]",
          )}
        >
          required
        </span>
      )}
      {defaultValue && (
        <span className="inline-flex h-5.5 items-center gap-1.5 rounded-md bg-fd-muted px-1.5 text-xs">
          <span className="text-fd-muted-foreground">default</span>
          <span className="font-mono text-fd-foreground">{defaultValue}</span>
        </span>
      )}
    </div>
    {children && <div className="text-sm text-fd-foreground/70">{children}</div>}
    {services && (
      <span className={cn("text-fd-muted-foreground", "text-[0.8125rem]")}>{services}</span>
    )}
  </div>
);
