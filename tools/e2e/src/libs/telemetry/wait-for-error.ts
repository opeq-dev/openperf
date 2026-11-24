import { z } from "zod";

import { POLL_OPTIONS } from "../../testing/constants";
import { errorEventSchema } from "./error-event-schema";
import { invalidateReadCache } from "./invalidate-read-cache";
import { readApi } from "./read-api";

const groupsSchema = z.object({ data: z.array(z.object({ id: z.string() })) });

const occurrenceSchema = z.object({ occurrence: errorEventSchema.nullable() });

export const waitForError = async (message: string) => {
  const deadline = Date.now() + POLL_OPTIONS.timeout;

  for (;;) {
    await invalidateReadCache();
    const now = Date.now();
    const window = new URLSearchParams({
      from: new Date(now - 3_600_000).toISOString(),
      to: new Date(now + 60_000).toISOString(),
    });
    const [group] = groupsSchema.parse(
      await readApi(`/api/v1/errors?${new URLSearchParams([...window, ["message", message]])}`),
    ).data;

    if (group) {
      const { occurrence } = occurrenceSchema.parse(
        await readApi(`/api/v1/errors/${group.id}/occurrence?${window}`),
      );

      if (occurrence) {
        return occurrence;
      }
    }

    if (Date.now() >= deadline) {
      throw new Error(`No error occurrence matches "${message}" yet`);
    }

    await Bun.sleep(POLL_OPTIONS.interval);
  }
};
