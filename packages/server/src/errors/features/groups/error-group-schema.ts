import { z } from "zod";

import { errorGroupTriageSchema } from "./error-group-triage-schema";

export const errorGroupSchema = errorGroupTriageSchema
  .extend({
    lastSeenAt: z.iso.datetime(),
    count: z.number().int(),
    users: z.number().int(),
    environments: z.array(z.string()),
    services: z.array(z.string()),
  })
  .meta({ id: "ErrorGroup" });

export type ErrorGroup = z.infer<typeof errorGroupSchema>;
