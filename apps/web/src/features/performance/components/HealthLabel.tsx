import { useLingui } from "@lingui/react/macro";
import { Dot } from "@openperf/deft";
import type { ReactNode } from "react";

import type { PerformanceHealth } from "@/libs/api";

import { healthLabels, healthTones } from "../constants";

interface HealthLabelProps {
  children?: ReactNode;
  health: PerformanceHealth;
}

export const HealthLabel = ({ children, health }: HealthLabelProps) => {
  const { i18n } = useLingui();

  return (
    <Dot.Root className="font-medium whitespace-nowrap" tone={healthTones[health].dot}>
      {children ?? i18n._(healthLabels[health])}
    </Dot.Root>
  );
};
