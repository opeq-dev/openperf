import { useLingui } from "@lingui/react/macro";
import { type ReactNode, use } from "react";

import { cn } from "../../libs/tailwind";
import { WaterfallContext } from "./WaterfallContext";

export interface WaterfallRulerProps {
  formatDuration?: (milliseconds: number) => ReactNode;
}

export const WaterfallRuler = ({ formatDuration }: WaterfallRulerProps) => {
  const { i18n } = useLingui();
  const { duration, ticks } = use(WaterfallContext);
  const format =
    formatDuration ??
    ((value: number) =>
      new Intl.NumberFormat(i18n.locale, {
        style: "unit",
        unit: "millisecond",
        unitDisplay: "short",
      }).format(value));

  return (
    <div
      aria-hidden={true}
      className={cn(
        "grid h-control-sm items-center text-body-sm text-subtle",
        "grid-cols-[var(--waterfall-name)_1fr]",
      )}
    >
      <span />
      <div className="relative h-4">
        {ticks.map((tick) => (
          <span
            className={cn(
              "absolute whitespace-nowrap tabular-nums transition-opacity duration-300 ease-out-smooth",
              "starting:opacity-0",
              "motion-reduce:transition-none",
              tick / duration > 0.85 ? "-translate-x-full pr-1" : "pl-1",
            )}
            key={tick}
            style={{ left: `${(tick / duration) * 100}%` }}
          >
            {format(tick)}
          </span>
        ))}
      </div>
    </div>
  );
};
