import { clickhouseEnvSchema } from "@openperf/server/clickhouse";
import { objectStorageEnvSchema } from "@openperf/server/storage";
import { z } from "zod";

export const readEnvironment = () =>
  z
    .object({
      DATABASE_URL: z.string(),
      ...clickhouseEnvSchema.shape,
      ...objectStorageEnvSchema.shape,
    })
    .parse(process.env);
