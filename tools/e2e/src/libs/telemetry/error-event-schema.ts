import { z } from "zod";

export const errorEventSchema = z.object({
  message: z.string(),
  level: z.string(),
  handled: z.boolean().nullable(),
  serviceName: z.string(),
  stack: z.string().nullable(),
});
