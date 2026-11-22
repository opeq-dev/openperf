import { z } from "zod";

import { releaseReferenceResponse } from "./release-reference.response";
import { releaseResponse } from "./release.response";

export const releaseDetailResponse = releaseResponse
  .extend({ previousRelease: releaseReferenceResponse.nullable() })
  .meta({ id: "ReleaseDetail" });

export type ReleaseDetail = z.input<typeof releaseDetailResponse>;
