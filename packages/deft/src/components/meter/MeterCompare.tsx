import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../../libs/tailwind";

export interface MeterComparePeriod {
  label: ReactNode;
  text: ReactNode;
  value: number;
}

export interface MeterCompareProps extends HTMLAttributes<HTMLDListElement> {
  current: MeterComparePeriod;
  previous: MeterComparePeriod;
  tone?: "danger" | "story" | "warning";
}

const TONES = {
  danger: "bg-chart-danger",
  story: "bg-chart-line",
  warning: "bg-chart-warning",
} as const;

export const MeterCompare = ({
  className,
  current,
  previous,
  tone = "story",
  ...props
}: MeterCompareProps) => {
  const max = Math.max(current.value, previous.value);

  return (
    <dl
      {...props}
      className={cn(
        "grid items-center gap-x-3 gap-y-1.5 text-body-md tabular-nums",
        "grid-cols-[max-content_minmax(0,1fr)_minmax(4rem,max-content)]",
        className,
      )}
      data-slot="meter-compare"
    >
      {[
        { key: "current", period: current, bar: TONES[tone], text: "font-semibold text-default" },
        { key: "previous", period: previous, bar: "bg-chart-bar", text: "font-medium text-muted" },
      ].map((row) => (
        <div className={cn("contents", row.text)} key={row.key}>
          <dt className="whitespace-nowrap">{row.period.label}</dt>
          <span
            aria-hidden={true}
            className={cn("h-1.5 rounded-xs", row.bar)}
            style={{ width: max > 0 ? `${(row.period.value / max) * 100}%` : 0 }}
          />
          <dd className="text-right whitespace-nowrap">{row.period.text}</dd>
        </div>
      ))}
    </dl>
  );
};
