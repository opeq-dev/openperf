import { z } from "zod";

import type { QueueSource } from "../../types";

const statsSchema = z.object({ pending: z.number(), lagMs: z.number() });

export const readQueueStats = async ({ detail, url }: QueueSource) => {
  const response = await fetch(`${url}/healthz`);

  return statsSchema.parse(z.record(z.string(), z.unknown()).parse(await response.json())[detail]);
};
