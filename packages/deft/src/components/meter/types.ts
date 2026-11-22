import type { ReactNode } from "react";

export interface MeterPart {
  id: string;
  label: ReactNode;
  value: number;
}
