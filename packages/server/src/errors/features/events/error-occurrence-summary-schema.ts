import type { z } from "zod";

import { errorEvent } from "../../../otlp";

export const errorOccurrenceSummarySchema = errorEvent
  .omit({ breadcrumbs: true })
  .meta({ id: "ErrorOccurrenceSummary" });

export type ErrorOccurrenceSummary = z.infer<typeof errorOccurrenceSummarySchema>;
