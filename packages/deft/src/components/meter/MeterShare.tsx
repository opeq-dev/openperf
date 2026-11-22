import { useLingui } from "@lingui/react/macro";
import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export interface MeterShareProps extends HTMLAttributes<HTMLDivElement> {
  max?: number;
  showValue?: boolean;
  value: number;
}

export const MeterShare = ({
  className,
  max = 1,
  showValue = true,
  value,
  ...props
}: MeterShareProps) => {
  const { i18n } = useLingui();

  return (
    <div
      {...props}
      className={cn("flex w-22 items-center gap-2", className)}
      data-slot="meter-share"
    >
      <div className="h-1 flex-1 overflow-hidden rounded-xs bg-chart-grid">
        <div
          className="h-full rounded-xs bg-chart-line-muted"
          style={{ width: `${(value / max) * 100}%` }}
        />
      </div>
      {showValue && (
        <span className="w-9 shrink-0 text-right text-body-md text-muted tabular-nums">
          {new Intl.NumberFormat(i18n.locale, {
            maximumFractionDigits: 0,
            style: "percent",
          }).format(value)}
        </span>
      )}
    </div>
  );
};
