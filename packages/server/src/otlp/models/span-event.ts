import { z } from "zod";

export const spanEvent = z.object({
  name: z.string(),
  timestamp: z.iso.datetime(),
  attributes: z.record(z.string(), z.string()),
});
