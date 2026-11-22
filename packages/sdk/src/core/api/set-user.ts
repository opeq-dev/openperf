import { getClient } from "../libs/client";
import type { User } from "../types";

/**
 * Adds the user to later errors and spans, and `null` clears it. On a server, inside a request it
 * applies to that request only.
 */
export const setUser = (user: null | User): void => {
  getClient()?.setUser(user);
};
