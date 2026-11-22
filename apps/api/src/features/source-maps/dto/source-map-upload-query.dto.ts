import { DEFAULT_URL_PREFIX } from "@openperf/server/ingest";
import { z } from "zod";

export const sourceMapUploadQueryDto = z.object({
  urlPrefix: z.string().trim().min(1).max(512).default(DEFAULT_URL_PREFIX),
});

export type SourceMapUploadQuery = z.infer<typeof sourceMapUploadQueryDto>;
