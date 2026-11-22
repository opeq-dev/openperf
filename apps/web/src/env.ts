import { z } from "zod";

const blankToUndefined = (value: unknown) => (value === "" ? undefined : value);

const origin = z.preprocess(blankToUndefined, z.url().optional());

const originWithFallback = (fallback: string) =>
  z.preprocess(blankToUndefined, z.url().default(fallback));

export const webEnvSchema = z.object({
  API_ORIGIN: originWithFallback("http://localhost:4000"),
  APP_DASHBOARD_ORIGIN: z.preprocess(blankToUndefined, z.url()),
  INGEST_ORIGIN: originWithFallback("http://localhost:4100"),
  MCP_ORIGIN: originWithFallback("http://localhost:4500"),
  PUBLIC_API_ORIGIN: origin,
  PUBLIC_INGEST_ORIGIN: origin,
});
