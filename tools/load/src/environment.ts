import { z } from "zod";

const externalTargetSchema = z.object({
  LOAD_INGEST_URL: z.url(),
  LOAD_PROJECT_KEY: z.string().min(1),
  LOAD_CLICKHOUSE_URL: z.url(),
  LOAD_CLICKHOUSE_DATABASE: z.string().min(1),
  LOAD_CLICKHOUSE_USER: z.string().min(1),
  LOAD_CLICKHOUSE_PASSWORD: z.string(),
  LOAD_WORKER_ERRORS_URL: z.url().optional(),
});

const externalApiSchema = z
  .object({
    LOAD_API_URL: z.url(),
    LOAD_API_COOKIE: z.string().min(1),
    LOAD_ORGANIZATION_ID: z.string().min(1),
  })
  .transform((variables) => ({
    apiUrl: variables.LOAD_API_URL,
    cookie: variables.LOAD_API_COOKIE,
    organizationId: variables.LOAD_ORGANIZATION_ID,
  }));

export const externalTarget =
  process.env.LOAD_INGEST_URL === undefined
    ? null
    : {
        ...externalTargetSchema.parse(process.env),
        readApi: () => externalApiSchema.parse(process.env),
      };
