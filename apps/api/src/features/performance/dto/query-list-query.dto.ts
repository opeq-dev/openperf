import type { z } from "zod";

import { searchText } from "../../../common/schema";
import { dependencyListQueryDto } from "./dependency-list-query.dto";

export const queryListQueryDto = dependencyListQueryDto.extend({ statement: searchText });

export type QueryListQuery = z.infer<typeof queryListQueryDto>;
