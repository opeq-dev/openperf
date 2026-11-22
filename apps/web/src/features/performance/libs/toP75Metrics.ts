import { vitalDisplayOrder, type VitalP75Metrics, type WebVitalName } from "@openperf/shared";

export const toP75Metrics = (
  pick: (name: WebVitalName) => null | number | undefined,
): VitalP75Metrics =>
  Object.fromEntries(
    vitalDisplayOrder.flatMap((name) => {
      const p75 = pick(name);

      return p75 === null || p75 === undefined ? [] : [[name, { p75 }]];
    }),
  );
