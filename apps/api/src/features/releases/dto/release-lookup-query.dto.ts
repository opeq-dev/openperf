import { z } from "zod";

import { idParamDto, releaseVersionDto } from "../../../common/schema";

export const releaseLookupQueryDto = z.object({
  projectId: idParamDto,
  version: releaseVersionDto,
});

export type ReleaseLookupQuery = z.infer<typeof releaseLookupQueryDto>;
