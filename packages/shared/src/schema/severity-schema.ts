import { z } from "zod";

import { severities } from "./constants";

export const severitySchema = z.enum(severities).meta({ id: "Severity" });

export type Severity = z.infer<typeof severitySchema>;
