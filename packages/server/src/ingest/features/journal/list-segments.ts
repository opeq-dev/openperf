import { SEGMENT_SUFFIX } from "./constants";
import { listEntries } from "./list-entries";

export const listSegments = async (directory: string): Promise<number[]> =>
  (await listEntries(directory))
    .filter((name) => name.endsWith(SEGMENT_SUFFIX))
    .map((name) => Number.parseInt(name, 10))
    .toSorted((a, b) => a - b);
