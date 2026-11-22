import { z } from "zod";

export const errorReleaseResponse = z
  .object({
    id: z.string(),
    version: z.string(),
    projectVersion: z.string(),
    ref: z.string().nullable(),
    seenAt: z.iso.datetime(),
  })
  .meta({ id: "ErrorRelease" });

export type ErrorRelease = z.infer<typeof errorReleaseResponse>;
