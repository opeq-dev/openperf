import { z } from "zod";

export const releaseReferenceResponse = z
  .object({ id: z.string(), version: z.string() })
  .meta({ id: "ReleaseReference" });
