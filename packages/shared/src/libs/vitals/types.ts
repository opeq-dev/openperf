import type { WebVitalName } from "../../schema";

export type VitalBand = "good" | "needsImprovement" | "poor";

export type VitalP75Metrics = Partial<Record<WebVitalName, { p75: number }>>;

export interface VitalScore {
  name: WebVitalName;
  score: number;
  weight: number;
}
