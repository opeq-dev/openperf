import { severities } from "@openperf/shared";
import { z } from "zod";

export const breadcrumb = z.object({
  timestamp: z.iso.datetime(),
  category: z.string(),
  message: z.string().nullable(),
  level: z.enum(severities),
  data: z.record(z.string(), z.string()),
});

export type Breadcrumb = z.infer<typeof breadcrumb>;
