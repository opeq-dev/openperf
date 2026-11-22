import { useLingui } from "@lingui/react/macro";
import { Property } from "@openperf/deft";
import { getVitalBand, vitalDisplayOrder } from "@openperf/shared";
import { IconGauge } from "@tabler/icons-react";

import type { WebVitals } from "@/libs/api";
import { vitalLabels, vitalTitles } from "@/libs/vocabulary";

import { bandTones } from "../../constants";
import { formatVitalValue } from "../../libs";

interface TransactionWebVitalsProps {
  vitals: WebVitals;
}

export const TransactionWebVitals = ({ vitals }: TransactionWebVitalsProps) => {
  const { t, i18n } = useLingui();

  return (
    <Property.Section heading={t`Web vitals`}>
      {vitalDisplayOrder.flatMap((name) => {
        const metric = vitals[name];

        if (!metric) {
          return [];
        }

        const tone = bandTones[getVitalBand({ name, value: metric.p75 })];

        return [
          <Property.Root
            icon={<IconGauge />}
            key={name}
            meta={
              <span className={tone.text} title={i18n._(tone.label)}>
                {formatVitalValue({ i18n, name, value: metric.p75 })}
              </span>
            }
            title={vitalTitles[name]}
          >
            {vitalLabels[name]}
          </Property.Root>,
        ];
      })}
    </Property.Section>
  );
};
