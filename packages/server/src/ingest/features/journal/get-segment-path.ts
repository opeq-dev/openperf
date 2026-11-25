import { join } from "node:path";

import { SEGMENT_SUFFIX } from "./constants";

export const getSegmentPath = (directory: string, segment: number) =>
  join(directory, `${String(segment).padStart(12, "0")}${SEGMENT_SUFFIX}`);
