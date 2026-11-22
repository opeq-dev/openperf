import { getClient } from "../libs/client";

/**
 * Sends everything queued. Await it before `process.exit()` and at the end of a serverless
 * handler.
 */
export const flush = async (): Promise<void> => {
  await getClient()?.flush();
};
