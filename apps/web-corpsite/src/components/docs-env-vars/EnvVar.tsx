import { cn } from "cn";
import type { ReactNode } from "react";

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
  <div className={cn("flex flex-col gap-0.5 px-4 py-3", "[&_p]:my-0")}>
    <div className="flex flex-wrap items-center gap-2">
      <span className={cn("font-mono font-medium text-fd-foreground", "text-[0.84375rem]")}>
        {name}
      </span>
      {required && (
        <span
          className={cn(
            "rounded bg-red-500/10 px-1.5 text-xs font-semibold text-red-600",
            "dark:text-red-400",
          )}
        >
          required
        </span>
      )}
      {defaultValue && (
        <span className="rounded bg-fd-muted px-1.5 font-mono text-xs text-fd-muted-foreground">
          {defaultValue}
        </span>
      )}
    </div>
    {children && <div className="text-fd-foreground/75">{children}</div>}
    {services && (
      <span className={cn("text-fd-muted-foreground", "text-[0.8125rem]")}>{services}</span>
    )}
  </div>
);
