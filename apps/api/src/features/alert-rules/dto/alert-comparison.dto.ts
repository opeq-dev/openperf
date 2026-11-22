import { alertComparisons } from "@openperf/server/postgres";
import { z } from "zod";

export const alertComparisonDto = z.enum(alertComparisons).meta({ id: "AlertComparison" });
