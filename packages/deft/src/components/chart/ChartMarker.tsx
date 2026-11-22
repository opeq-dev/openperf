import type { Icon } from "@tabler/icons-react";
import { type ReactNode, use } from "react";

import { cn } from "../../libs/tailwind";
import { ChartContext } from "./ChartContext";
import { getMarkerPosition } from "./libs";

export interface ChartMarkerProps {
  align?: "center" | "start";
  icon?: Icon;
  label?: ReactNode;
  time: number;
  tone?: "danger" | "story" | "warning";
}

const TONES = {
  danger: "text-danger",
  story: "text-subtle",
  warning: "text-warning",
} as const;

export const ChartMarker = ({
  align,
  icon: Icon,
  label,
  time,
  tone = "story",
}: ChartMarkerProps) => {
  const { data } = use(ChartContext);
  const position = getMarkerPosition({ align, data, time });

  if (position === null) {
    return null;
  }

  return (
    <div
      className="pointer-events-none absolute inset-y-0"
      data-slot="chart-marker"
      style={{ left: `${(position / data.length) * 100}%` }}
    >
      <div aria-hidden={true} className={cn("h-full w-px bg-current", TONES[tone])} />
      {label && (
        <span
          className={cn(
            "absolute bottom-full left-0 mb-0.5 inline-flex -translate-x-1/2 items-center gap-1 text-body-md font-medium whitespace-nowrap",
            tone === "story" ? "text-secondary" : TONES[tone],
          )}
        >
          {Icon && <Icon aria-hidden={true} className="size-3 text-subtle" />}
          {label}
        </span>
      )}
    </div>
  );
};
