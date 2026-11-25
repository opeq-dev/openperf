import { z } from "zod";

const healthSchema = z.object({
  queues: z.object({ pendingBytes: z.number(), written: z.number(), lagMs: z.number() }),
});

export const readJournal = async (url: string) => {
  const response = await fetch(new URL("/healthz", url));

  return healthSchema.parse(await response.json()).queues;
};
