import { z } from "zod";

import { stringList } from "../../../common/schema";

export const releaseHealthQueryDto = z.object({ environment: stringList });

export type ReleaseHealthQuery = z.infer<typeof releaseHealthQueryDto>;
