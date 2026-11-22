import { useLingui } from "@lingui/react/macro";
import { getVitalBand, type WebVitalName } from "@openperf/shared";

import { cn } from "@/libs/tailwind";

import { bandTones } from "../../constants";
import { formatVitalValue } from "../../libs";

interface VitalCellProps {
  name: WebVitalName;
  value: number | undefined;
}

export const VitalCell = ({ name, value }: VitalCellProps) => {
  const { i18n } = useLingui();

  if (value === undefined) {
    return null;
  }

  const band = getVitalBand({ name, value });

  return (
    <span className={cn(band !== "good" && cn("font-semibold", bandTones[band].text))}>
      {formatVitalValue({ i18n, name, value })}
    </span>
  );
};
