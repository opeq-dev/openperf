import type { z } from "zod";

import { searchText } from "../../../common/schema";
import { dependencyListQueryDto } from "./dependency-list-query.dto";

export const domainListQueryDto = dependencyListQueryDto.extend({ domain: searchText });

export type DomainListQuery = z.infer<typeof domainListQueryDto>;
