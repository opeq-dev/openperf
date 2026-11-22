import { z } from "zod";

export const integrationTestResultResponse = z
  .object({
    delivered: z.boolean(),
    error: z.string().nullable(),
  })
  .meta({ id: "IntegrationTestResult" });

export type IntegrationTestResult = z.infer<typeof integrationTestResultResponse>;
