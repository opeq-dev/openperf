import { z } from "zod";

import { offsetPageShape, stringList } from "../../../common/schema";

export const releaseIssuesQueryDto = z.object({ environment: stringList, ...offsetPageShape });

export type ReleaseIssuesQuery = z.infer<typeof releaseIssuesQueryDto>;
