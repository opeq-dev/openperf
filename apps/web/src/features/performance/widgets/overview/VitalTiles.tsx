import { useLingui } from "@lingui/react/macro";

import type { WebVitals } from "@/libs/api";

import { PAGE_VITALS } from "./constants";
import { VitalTile } from "./VitalTile";

interface VitalTilesProps {
  vitals: undefined | WebVitals;
}

export const VitalTiles = ({ vitals }: VitalTilesProps) => {
  const { t } = useLingui();

  return (
    <ul aria-label={t`Core web vitals, p75`} className="grid grid-cols-3 gap-x-3">
      {PAGE_VITALS.map((name) => (
        <VitalTile key={name} name={name} value={vitals?.[name]?.p75} />
      ))}
    </ul>
  );
};
