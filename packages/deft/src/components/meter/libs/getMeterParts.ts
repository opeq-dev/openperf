import type { ReactNode } from "react";

import { partsRampClassNames } from "../constants";
import type { MeterPart } from "../types";

export interface GetMeterPartsParams {
  otherLabel: ReactNode;
  parts: MeterPart[];
}

export const getMeterParts = ({ otherLabel, parts }: GetMeterPartsParams) => {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const displayedParts =
    parts.length > partsRampClassNames.length
      ? [
          ...parts.slice(0, partsRampClassNames.length - 1).map((part) => ({
            key: `part-${part.id}`,
            label: part.label,
            value: part.value,
          })),
          {
            key: "other",
            label: otherLabel,
            value: parts
              .slice(partsRampClassNames.length - 1)
              .reduce((sum, part) => sum + part.value, 0),
          },
        ]
      : parts.map((part) => ({ key: `part-${part.id}`, label: part.label, value: part.value }));

  return { displayedParts, total };
};
