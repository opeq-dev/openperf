import type { ReplayRecord } from "./types";

export const readEventField = (event: ReplayRecord, key: string): unknown => {
  return typeof event.data === "object" && event.data !== null
    ? Reflect.get(event.data, key)
    : undefined;
};
