import { z } from "zod";

export const spanOpBreakdownSchema = z
  .object({
    op: z.string(),
    count: z.number().int(),
    timeSpent: z.number(),
    p95: z.number(),
  })
  .meta({ id: "SpanOpBreakdown" });
