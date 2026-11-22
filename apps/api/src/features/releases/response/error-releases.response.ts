import { z } from "zod";

import { errorReleaseResponse } from "./error-release.response";

export const errorReleasesResponse = z
  .object({
    first: errorReleaseResponse.nullable(),
    last: errorReleaseResponse.nullable(),
  })
  .meta({ id: "ErrorReleases" });

export type ErrorReleases = z.infer<typeof errorReleasesResponse>;
