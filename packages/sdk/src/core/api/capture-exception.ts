import { getClient } from "../libs/client";
import type { CaptureContext } from "../types";

/** Reports an error with the current user, tags and breadcrumbs. */
export const captureException = (error: unknown, context?: CaptureContext): void => {
  getClient()?.captureException(error, { handled: true, ...context });
};
