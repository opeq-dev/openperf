import type { ReplayEvent } from "./types";

export const readEventField = (event: ReplayEvent, key: string): unknown => {
  return typeof event.data === "object" && event.data !== null
    ? Reflect.get(event.data, key)
    : undefined;
};
