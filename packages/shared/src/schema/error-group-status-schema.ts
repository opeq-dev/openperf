import { z } from "zod";

import { errorGroupStatuses } from "./constants";

export const errorGroupStatusSchema = z.enum(errorGroupStatuses).meta({ id: "ErrorGroupStatus" });

export type ErrorGroupStatus = z.infer<typeof errorGroupStatusSchema>;
