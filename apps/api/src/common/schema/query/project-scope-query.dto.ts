import { z } from "zod";

import { queryArray } from "./query-array";

export const projectScopeQueryDto = z.object({ projectIds: queryArray(z.string()).optional() });

export type ProjectScopeQuery = z.infer<typeof projectScopeQueryDto>;
