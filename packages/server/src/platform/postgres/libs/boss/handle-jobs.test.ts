import type { Job } from "pg-boss";
import { describe, expect, it } from "vite-plus/test";

import { recordLogs } from "../../../logging/libs/testing";
import { handleJobs } from "./handle-jobs";

const buildJob = (id: string): Job<{ id: string }> => {
  return {
    id,
    name: "email-send",
    data: { id },
    expireInSeconds: 60,
    heartbeatSeconds: null,
    retryCount: 0,
    signal: new AbortController().signal,
  };
};

describe("handleJobs", () => {
  it("should log the start and finish of every job in the batch tagged with its queue and id", async () => {
    const readLogs = recordLogs();

    await handleJobs(() => Promise.resolve())([buildJob("a"), buildJob("b")]);

    expect(readLogs()).toMatchObject([
      { level: "debug", msg: "Job started", queue: "email-send", jobId: "a" },
      { level: "debug", msg: "Job started", queue: "email-send", jobId: "b" },
      { level: "debug", msg: "Job finished", queue: "email-send", jobId: "a" },
      { level: "debug", msg: "Job finished", queue: "email-send", jobId: "b" },
    ]);
  });

  it("should rethrow a failed job so the queue retries it", async () => {
    const failure = new Error("smtp down");

    await expect(handleJobs(() => Promise.reject(failure))([buildJob("a")])).rejects.toBe(failure);
  });
});
