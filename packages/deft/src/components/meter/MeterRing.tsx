import { useLingui } from "@lingui/react/macro";
import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export interface MeterRingProps extends HTMLAttributes<HTMLDivElement> {
  showValue?: boolean;
  value: number;
}

const CIRCUMFERENCE = 2 * Math.PI * 6;

export const MeterRing = ({ className, showValue = true, value, ...props }: MeterRingProps) => {
  const { i18n } = useLingui();

  return (
    <div {...props} className={cn("flex items-center gap-1.5", className)} data-slot="meter-ring">
      <svg aria-hidden={true} className="size-4 shrink-0 -rotate-90" viewBox="0 0 16 16">
        <circle className="fill-none stroke-chart-neutral" cx={8} cy={8} r={6} strokeWidth={2.5} />
        <circle
          className="fill-none stroke-chart-line-muted"
          cx={8}
          cy={8}
          r={6}
          strokeDasharray={`${Math.min(Math.max(value, 0), 1) * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
          strokeLinecap="round"
          strokeWidth={2.5}
        />
      </svg>
      {showValue && (
        <span className="text-body-md text-muted tabular-nums">
          {new Intl.NumberFormat(i18n.locale, {
            maximumFractionDigits: 0,
            style: "percent",
          }).format(value)}
        </span>
      )}
    </div>
  );
};
