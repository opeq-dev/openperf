import type { IKeyValue } from "../../wire";
import { readAnyValue } from "./read-any-value";
import { readList } from "./read-list";

export const getAttributes = (list: IKeyValue[] | undefined): Record<string, unknown> =>
  Object.fromEntries(readList(list).map((entry) => [entry.key, readAnyValue(entry.value)]));
