import { useLingui } from "@lingui/react/macro";
import { Dot, Meter } from "@openperf/deft";
import { getVitalBand, type WebVitalName, webVitalThresholds } from "@openperf/shared";

import { cn } from "@/libs/tailwind";
import { vitalLabels, vitalTitles } from "@/libs/vocabulary";

import { bandTones } from "../../constants";
import { formatVitalValue } from "../../libs";

interface VitalTileProps {
  name: WebVitalName;
  value: number | undefined;
}

export const VitalTile = ({ name, value }: VitalTileProps) => {
  const { i18n } = useLingui();
  const tone = value === undefined ? undefined : bandTones[getVitalBand({ name, value })];

  return (
    <li className="flex min-w-0 flex-col gap-1.5" title={vitalTitles[name]}>
      <span className="flex items-baseline justify-between gap-1.5">
        <Dot.Root className="font-semibold tracking-wide text-muted" tone={tone?.dot ?? "debug"}>
          {vitalLabels[name]}
        </Dot.Root>
        <span
          className={cn(
            "text-body-md font-semibold whitespace-nowrap tabular-nums",
            tone?.text ?? "text-muted",
          )}
        >
          {value === undefined ? "—" : formatVitalValue({ i18n, name, value })}
        </span>
      </span>
      <Meter.Scale
        good={webVitalThresholds[name].good}
        poor={webVitalThresholds[name].poor}
        value={value}
      />
    </li>
  );
};
