import { errorLevels } from "@openperf/shared";
import { z } from "zod";

export const errorLevelSchema = z.enum(errorLevels).meta({ id: "ErrorLevel" });
