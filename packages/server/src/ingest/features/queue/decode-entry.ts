import { type QueueEntry, queueEntrySchema } from "./queue-entry-schema";

export const decodeEntry = (raw: string): QueueEntry => {
  try {
    return queueEntrySchema.parse(JSON.parse(raw));
  } catch (cause) {
    throw new TypeError("Malformed queue entry", { cause });
  }
};
