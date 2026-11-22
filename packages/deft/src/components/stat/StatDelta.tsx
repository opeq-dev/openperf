import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export interface StatDeltaProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: "danger" | "neutral" | "success" | "warning";
}

const TONES = {
  danger: "text-danger",
  neutral: "text-secondary",
  success: "text-success",
  warning: "text-warning",
} as const;

export const StatDelta = ({ className, tone = "neutral", ...props }: StatDeltaProps) => (
  <span
    {...props}
    className={cn("text-body-md font-semibold whitespace-nowrap", TONES[tone], className)}
    data-slot="stat-delta"
  />
);
