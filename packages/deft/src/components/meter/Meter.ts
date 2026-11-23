import { MeterCompare } from "./MeterCompare";
import { MeterDistribution } from "./MeterDistribution";
import { MeterParts } from "./MeterParts";
import { MeterRange } from "./MeterRange";
import { MeterRing } from "./MeterRing";
import { MeterScale } from "./MeterScale";
import { MeterShare } from "./MeterShare";

export const Meter = {
  Compare: MeterCompare,
  Distribution: MeterDistribution,
  Parts: MeterParts,
  Range: MeterRange,
  Ring: MeterRing,
  Root: MeterShare,
  Scale: MeterScale,
} as const;
