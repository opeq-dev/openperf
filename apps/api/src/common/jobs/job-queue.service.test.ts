import { describe, expect, it } from "bun:test";

import { createDatabase } from "@openperf/server/postgres";

import { JobQueueService } from "./job-queue.service";

describe("JobQueueService", () => {
  it("should start the queue again after a failed start", async () => {
    const { client, database } = createDatabase({ url: "postgresql://test:test@127.0.0.1:1/test" });
    const jobs = new JobQueueService(database);

    const first = jobs.getStartedBoss();
    await expect(first).rejects.toThrow();

    const second = jobs.getStartedBoss();
    await expect(second).rejects.toThrow();
    expect(second).not.toBe(first);

    await client.close();
  });
});
