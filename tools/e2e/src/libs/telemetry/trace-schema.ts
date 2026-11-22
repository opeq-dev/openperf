import { z } from "zod";

import { errorEventSchema } from "./error-event-schema";

export const traceSchema = z.object({
  spans: z.array(
    z.object({
      name: z.string(),
      kind: z.string(),
      serviceName: z.string(),
      environment: z.string(),
      httpRoute: z.string().nullable(),
      httpStatusCode: z.number().nullable(),
      measurements: z.record(z.string(), z.number()),
      resourceAttributes: z.record(z.string(), z.string()),
    }),
  ),
  logs: z.array(z.object({ body: z.string(), serviceName: z.string() })),
  errors: z.array(errorEventSchema.extend({ groupId: z.string().nullable() })),
});

export type Trace = z.infer<typeof traceSchema>;
