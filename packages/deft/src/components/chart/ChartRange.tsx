import { type ReactNode, use } from "react";

import { cn } from "../../libs/tailwind";
import { Tooltip } from "../tooltip";
import { ChartContext } from "./ChartContext";
import { COLUMN_GAP, COLUMN_MAX_WIDTH } from "./constants";

export interface ChartRangeProps {
  className?: string;
  from: number;
  label?: ReactNode;
  to?: number;
}

export const ChartRange = ({ className, from, label, to }: ChartRangeProps) => {
  const { data } = use(ChartContext);
  const start = Math.max(
    data.findLastIndex((datum) => datum.time <= from),
    0,
  );
  const end =
    to === undefined ? data.length - 1 : data.findLastIndex((datum) => datum.time <= to) - 1;
  const share = 100 / data.length;
  const column = `min(${COLUMN_MAX_WIDTH}px, max(1px, ${share}% - ${COLUMN_GAP}px))`;

  if (end < start) {
    return null;
  }

  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        className="absolute top-full flex h-3 items-start pt-0.5"
        data-slot="chart-range"
        render={<div />}
        style={{
          left: `calc(${(start + 0.5) * share}% - ${column} / 2)`,
          right: `calc(${100 - (end + 0.5) * share}% - ${column} / 2)`,
        }}
      >
        <div className={cn("h-1.5 w-full rounded-full bg-chart-line-muted", className)} />
      </Tooltip.Trigger>
      {label && <Tooltip.Content side="bottom">{label}</Tooltip.Content>}
    </Tooltip.Root>
  );
};
