import { MeterCompare } from "./MeterCompare";
import { MeterDistribution } from "./MeterDistribution";
import { MeterParts } from "./MeterParts";
import { MeterRange } from "./MeterRange";
import { MeterScale } from "./MeterScale";
import { MeterShare } from "./MeterShare";

export const Meter = {
  Compare: MeterCompare,
  Distribution: MeterDistribution,
  Parts: MeterParts,
  Range: MeterRange,
  Root: MeterShare,
  Scale: MeterScale,
} as const;
