import { type ReactNode, use } from "react";

import { cn } from "../../libs/tailwind";
import { ChartContext } from "./ChartContext";

export interface ChartThresholdProps {
  label?: ReactNode;
  tone?: "danger" | "warning";
  value: number;
}

export const ChartThreshold = ({ label, tone = "warning", value }: ChartThresholdProps) => {
  const { y } = use(ChartContext);

  return (
    <div
      aria-hidden={true}
      className="pointer-events-none absolute inset-x-0"
      data-slot="chart-threshold"
      style={{ top: Math.round(y(value)) }}
    >
      <div
        className={cn(
          "h-px opacity-40",
          tone === "warning" ? "bg-chart-warning" : "bg-chart-danger",
        )}
      />
      {label && (
        <span
          className={cn(
            "absolute right-0 bottom-1 text-body-md font-medium",
            tone === "warning" ? "text-warning" : "text-danger",
          )}
        >
          {label}
        </span>
      )}
    </div>
  );
};
