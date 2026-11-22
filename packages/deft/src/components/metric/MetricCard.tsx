import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../../libs/tailwind";
import { Stat, type StatDeltaProps } from "../stat";

export interface MetricCardProps extends HTMLAttributes<HTMLElement> {
  actions?: ReactNode;
  aside?: ReactNode;
  backdrop?: ReactNode;
  delta?: ReactNode;
  label: ReactNode;
  size?: "lg" | "md";
  status?: ReactNode;
  tone?: StatDeltaProps["tone"];
  unit?: ReactNode;
  value?: ReactNode;
}

export const MetricCard = ({
  actions,
  aside,
  backdrop,
  children,
  className,
  delta,
  label,
  size = "md",
  status,
  tone = "neutral",
  unit,
  value,
  ...props
}: MetricCardProps) => (
  <article
    {...props}
    className={cn(
      "relative isolate flex min-w-0 flex-col gap-1 overflow-hidden rounded-xl border border-subtle bg-default px-5 pt-3 pb-3.5 text-default",
      "before:pointer-events-none",
      "before:absolute",
      "before:top-1.5",
      "before:right-1.5",
      "before:size-[round(down,100%-12px,10px)]",
      "before:-z-10",
      "before:bg-metric-card-pattern",
      "before:bg-top-right",
      "before:opacity-8",
      "before:mix-blend-multiply",
      "dark:before:mix-blend-screen",
      "dark:before:invert",
      size === "lg"
        ? "before:mask-[radial-gradient(120%_100%_at_100%_0%,#000,transparent_85%)]"
        : "before:mask-[radial-gradient(100%_140%_at_100%_0%,#000,transparent_85%)]",
      className,
    )}
    data-slot="metric-card"
  >
    {backdrop && (
      <div
        aria-hidden={true}
        className={cn(
          "pointer-events-none absolute inset-x-0 top-9 bottom-0 -z-10",
          "mask-[linear-gradient(to_right,transparent_30%,#000_80%)]",
        )}
        data-slot="metric-card-backdrop"
      >
        {backdrop}
      </div>
    )}
    <header className="flex min-h-6 shrink-0 flex-wrap items-center gap-x-3 gap-y-1">
      <h3 className="truncate text-body-md font-semibold">{label}</h3>
      {(Boolean(actions) || Boolean(status)) && (
        <div className="ml-auto flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          {actions}
          {status && <span className="flex">{status}</span>}
        </div>
      )}
    </header>
    {value !== undefined && (
      <div className="flex items-end gap-6">
        <div className="flex min-w-32 shrink-0 flex-col gap-0.5">
          <span className="flex items-baseline gap-1 whitespace-nowrap">
            <span className={cn("font-medium tracking-tight tabular-nums", "text-[36px]/10")}>
              {value}
            </span>
            {unit && <span className="text-body-lg font-medium text-muted">{unit}</span>}
          </span>
          {delta && <Stat.Delta tone={tone}>{delta}</Stat.Delta>}
        </div>
        {aside && <div className="min-w-0 flex-1 pb-1">{aside}</div>}
      </div>
    )}
    {children}
  </article>
);
