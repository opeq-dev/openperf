import { getClient } from "../libs/client";
import type { Breadcrumb } from "../types";

/**
 * Records a step that later errors carry, keeping the last 100. On a server, inside a request it
 * applies to that request only.
 */
export const addBreadcrumb = (breadcrumb: Breadcrumb): void => {
  getClient()?.addBreadcrumb(breadcrumb);
};
