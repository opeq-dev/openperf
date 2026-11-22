import { z } from "zod";

import { performanceHealthSchema, performanceMetricSchema } from "../../libs/metric";
import { webVitalsSchema } from "./web-vitals-schema";

const browserPageSchema = z
  .object({
    transaction: z.string(),
    pageViews: z.number().int(),
    lastSeenAt: z.iso.datetime(),
    vitals: webVitalsSchema,
    score: z.number().nullable(),
  })
  .meta({ id: "BrowserPage" });

export const frontendOverviewSchema = z
  .object({
    score: performanceMetricSchema,
    pageLoad: performanceMetricSchema,
    failures: performanceMetricSchema,
    users: performanceMetricSchema,
    vitals: webVitalsSchema,
    pagesToFix: z.array(
      browserPageSchema.extend({ health: performanceHealthSchema }).meta({ id: "PageToFix" }),
    ),
    pages: z.array(browserPageSchema),
  })
  .meta({ id: "FrontendOverview" });

export type FrontendOverview = z.infer<typeof frontendOverviewSchema>;
