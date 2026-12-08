import { z } from "zod";

const blankToUndefined = (value: unknown) => (value === "" ? undefined : value);

const origin = z.preprocess(blankToUndefined, z.url().optional());

const originWithFallback = (fallback: string) =>
  z.preprocess(blankToUndefined, z.url().default(fallback));

export const webEnvSchema = z.object({
  API_ORIGIN: originWithFallback("http://localhost:4000"),
  API_INTERNAL_ORIGIN: origin,
  APP_DASHBOARD_ORIGIN: z.preprocess(blankToUndefined, z.url()),
  INGEST_ORIGIN: originWithFallback("http://localhost:4100"),
  MCP_ORIGIN: originWithFallback("http://localhost:4500"),
});
