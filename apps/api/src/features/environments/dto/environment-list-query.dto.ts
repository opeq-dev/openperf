import { windowQueryDto } from "../../../common/schema";

export const environmentListQueryDto = windowQueryDto;

export type EnvironmentListQuery = typeof environmentListQueryDto._zod.output;
