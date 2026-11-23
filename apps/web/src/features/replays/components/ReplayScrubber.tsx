import { useLingui } from "@lingui/react/macro";
import { Slider } from "@openperf/deft";

import { cn } from "@/libs/tailwind";

import type { ReplayMark, ReplayPeriod } from "../libs";

interface ReplayScrubberProps {
  currentMs: number;
  disabled: boolean;
  durationMs: number;
  inactive: readonly ReplayPeriod[];
  marks: readonly ReplayMark[];
  onSeek: (offsetMs: number) => void;
}

const MARK_CLASS_NAMES: Partial<Record<ReplayMark["kind"], string>> = {
  click: "h-1 bg-chart-line-muted",
  error: "z-1 h-2 bg-chart-danger",
  navigation: "h-2 bg-inverse",
};

export const ReplayScrubber = ({
  currentMs,
  disabled,
  durationMs,
  inactive,
  marks,
  onSeek,
}: ReplayScrubberProps) => {
  const { t } = useLingui();

  return (
    <Slider
      aria-label={t`Seek`}
      disabled={disabled}
      max={Math.max(durationMs, 1)}
      onValueChange={(value) => onSeek(value)}
      step={100}
      value={currentMs}
    >
      {inactive.map((period) => (
        <span
          aria-hidden={true}
          className={cn(
            "absolute inset-y-0",
            "bg-[repeating-linear-gradient(90deg,var(--bg-default)_0_3px,transparent_3px_6px)]",
          )}
          key={period.startMs}
          style={{
            left: `${(period.startMs / durationMs) * 100}%`,
            width: `${((period.endMs - period.startMs) / durationMs) * 100}%`,
          }}
        />
      ))}
      {marks
        .filter((mark) => MARK_CLASS_NAMES[mark.kind])
        .map((mark) => (
          <span
            aria-hidden={true}
            className={cn(
              "absolute bottom-full mb-1 w-0.5 -translate-x-1/2 rounded-full",
              MARK_CLASS_NAMES[mark.kind],
            )}
            key={mark.id}
            style={{ left: `${(mark.offsetMs / durationMs) * 100}%` }}
          />
        ))}
    </Slider>
  );
};
