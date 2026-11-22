import type { ReactNode } from "react";

import type { ReleaseStats } from "@/libs/api";

export interface ReleaseMetric {
  format: (value: number) => string;
  icon: ReactNode;
  id: string;
  lowerIsBetter: boolean;
  pick: (stats: ReleaseStats) => null | number;
  render: (value: ReactNode) => ReactNode;
  renderValue?: (value: number) => ReactNode;
}
