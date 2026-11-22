import { getClient } from "../libs/client";
import type { Primitive } from "../types";

/**
 * Adds an attribute to later errors and spans. On a server, inside a request it applies to that
 * request only.
 */
export const setTag = (key: string, value: Primitive): void => {
  getClient()?.setTag(key, value);
};
