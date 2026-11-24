import { describe, expect, it, vi } from "bun:test";

import type { QueueRedis } from "@openperf/server/ingest";
import { recordLogs } from "@openperf/server/logging/testing";
import type { NormalizedError } from "@openperf/server/otlp";

import { buildNormalizedError } from "../testing/build-normalized-error";
import { createMemoryRedis } from "../testing/create-memory-redis";
import { ErrorDeduplicator } from "./error-deduplicator";

const claimIn = (deduplicator: ErrorDeduplicator, errors: NormalizedError[]) =>
  deduplicator.claim({ errors, projectId: "project" }).then((claimed) => claimed.errors);

describe("ErrorDeduplicator", () => {
  it("should keep the first copy of an error id across requests", async () => {
    const deduplicator = new ErrorDeduplicator({ redis: createMemoryRedis(), windowMs: 1000 });
    const first = buildNormalizedError({ errorId: "e1", traceId: "a" });
    const copy = buildNormalizedError({ errorId: "e1", traceId: "b", fingerprint: "other" });
    expect(await claimIn(deduplicator, [first])).toEqual([first]);
    expect(await claimIn(deduplicator, [copy])).toEqual([]);
  });

  it("should match copies without an error id by trace and fingerprint", async () => {
    const deduplicator = new ErrorDeduplicator({ redis: createMemoryRedis(), windowMs: 1000 });
    const first = buildNormalizedError({ traceId: "a" });
    const otherTrace = buildNormalizedError({ traceId: "b" });
    const otherError = buildNormalizedError({ traceId: "a", fingerprint: "other" });
    expect(await claimIn(deduplicator, [first, buildNormalizedError({ traceId: "a" })])).toEqual([
      first,
    ]);
    expect(await claimIn(deduplicator, [otherTrace, otherError])).toEqual([otherTrace, otherError]);
  });

  it("should keep every error that has neither an error id nor a trace", async () => {
    const deduplicator = new ErrorDeduplicator({ redis: createMemoryRedis(), windowMs: 1000 });
    const errors = [buildNormalizedError({}), buildNormalizedError({})];
    expect(await claimIn(deduplicator, errors)).toEqual(errors);
    expect(await claimIn(deduplicator, errors)).toEqual(errors);
  });

  it("should keep an error again once its claim is released", async () => {
    const deduplicator = new ErrorDeduplicator({ redis: createMemoryRedis(), windowMs: 1000 });
    const error = buildNormalizedError({ errorId: "e1" });
    const { keys } = await deduplicator.claim({ errors: [error], projectId: "project" });
    await deduplicator.release(keys);
    expect(await claimIn(deduplicator, [error])).toEqual([error]);
  });

  it("should keep every error when redis fails", async () => {
    const deduplicator = new ErrorDeduplicator({
      redis: { send: vi.fn<QueueRedis["send"]>(() => Promise.reject(new Error("OOM"))) },
      windowMs: 1000,
    });
    const errors = [buildNormalizedError({ errorId: "e1" })];
    await expect(deduplicator.claim({ errors, projectId: "project" })).resolves.toEqual({
      errors,
      keys: [],
    });
  });

  it("should release its claims and keep the whole batch when one claim fails", async () => {
    const memory = createMemoryRedis();
    const send = vi.fn<QueueRedis["send"]>((command, args) =>
      command === "SET" && args[0]?.endsWith(":e2")
        ? Promise.reject(new Error("timeout"))
        : memory.send(command, args),
    );
    const deduplicator = new ErrorDeduplicator({ redis: { send }, windowMs: 1000 });
    const errors = [
      buildNormalizedError({ errorId: "e1" }),
      buildNormalizedError({ errorId: "e1" }),
      buildNormalizedError({ errorId: "e2" }),
    ];
    await expect(deduplicator.claim({ errors, projectId: "project" })).resolves.toEqual({
      errors,
      keys: [],
    });
    expect(memory.keys.size).toBe(0);
  });

  it("should log and swallow a failed release", async () => {
    const readLogs = recordLogs();
    const deduplicator = new ErrorDeduplicator({
      redis: { send: vi.fn<QueueRedis["send"]>(() => Promise.reject(new Error("timeout"))) },
      windowMs: 1000,
    });

    await expect(deduplicator.release(["key"])).resolves.toBeUndefined();
    expect(readLogs()).toContainEqual(
      expect.objectContaining({ msg: "Error duplicate release failed" }),
    );
  });

  it("should not touch redis when the window is zero", async () => {
    const redis = createMemoryRedis();
    const errors = [
      buildNormalizedError({ errorId: "e1" }),
      buildNormalizedError({ errorId: "e1" }),
    ];
    expect(await claimIn(new ErrorDeduplicator({ redis, windowMs: 0 }), errors)).toEqual(errors);
    expect(redis.send).not.toHaveBeenCalled();
  });
});
