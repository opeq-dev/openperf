import type { z } from "zod";

import { span } from "../otlp";

export const spanSchema = span
  .omit({ segmentTransaction: true, segmentOp: true })
  .meta({ id: "Span" });

export type TraceSpan = z.infer<typeof spanSchema>;
