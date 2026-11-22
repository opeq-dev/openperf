import { z } from "zod";

import { offsetPageShape, searchText, stringList, windowQueryDto } from "../../../common/schema";

export const releasesQueryDto = windowQueryDto.extend({
  version: searchText,
  environment: stringList,
  ...offsetPageShape,
});

export type ReleasesQuery = z.infer<typeof releasesQueryDto>;
