import { projectScopeQueryDto } from "./project-scope-query.dto";
import { timeRangeSchema } from "./time-range.schema";

export const windowQueryDto = timeRangeSchema.extend(projectScopeQueryDto.shape);
