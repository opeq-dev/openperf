import { inboundFilters } from "@openperf/shared";
import { z } from "zod";

export const projectKeyResolution = z.object({
  projectId: z.string(),
  allowedOrigins: z.array(z.string()),
  filteredQueryParams: z.array(z.string()).nullable().default(null),
  inboundFilters: z.array(z.enum(inboundFilters)).default([...inboundFilters]),
});

export type ProjectKeyResolution = z.infer<typeof projectKeyResolution>;
