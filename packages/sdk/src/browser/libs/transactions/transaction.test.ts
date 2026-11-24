import { afterEach, beforeEach, describe, expect, it, vi } from "bun:test";

import { createTestClient } from "../testing";
import { getNowMs } from "../time";

const startTransaction = () => {
  const { client, readExport } = createTestClient();
  const transaction = client.startTransaction({
    attributes: {},
    name: "/",
    startTimeMs: getNowMs(),
  });
  const readDurationsMs = async () => {
    const { spans } = await readExport();
    return spans.map((span) => span.durationNs / 1_000_000);
  };

  return { readDurationsMs, transaction };
};

describe("Transaction", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should end at the last activity once a second passes without another", async () => {
    const { readDurationsMs, transaction } = startTransaction();
    const done = transaction.startActivity();

    vi.advanceTimersByTime(400);
    await Promise.resolve();
    done();
    vi.advanceTimersByTime(999);
    await Promise.resolve();
    expect(await readDurationsMs()).toEqual([]);

    vi.advanceTimersByTime(1);
    await Promise.resolve();
    expect(await readDurationsMs()).toEqual([400]);
  });

  it("should end at the last finished activity when another one outlives its timeout", async () => {
    const { readDurationsMs, transaction } = startTransaction();
    const load = transaction.startActivity();
    transaction.startActivity(15_000);

    vi.advanceTimersByTime(2000);
    await Promise.resolve();
    load();
    vi.advanceTimersByTime(13_999);
    await Promise.resolve();
    expect(await readDurationsMs()).toEqual([]);

    vi.advanceTimersByTime(1001);
    await Promise.resolve();
    expect(await readDurationsMs()).toEqual([2000]);
  });

  it("should end when the only activity outlives its timeout", async () => {
    const { readDurationsMs, transaction } = startTransaction();
    transaction.startActivity(15_000);

    vi.advanceTimersByTime(16_000);
    await Promise.resolve();

    expect(await readDurationsMs()).toEqual([15_000]);
  });

  it("should end at the final timeout while an activity is still open", async () => {
    const { readDurationsMs, transaction } = startTransaction();
    transaction.startActivity();

    vi.advanceTimersByTime(30_000);
    await Promise.resolve();

    expect(await readDurationsMs()).toEqual([30_000]);
  });

  it("should send the span once when an activity finishes after the transaction ended", async () => {
    const { readDurationsMs, transaction } = startTransaction();
    const done = transaction.startActivity();

    vi.advanceTimersByTime(300);
    await Promise.resolve();
    transaction.end();
    done();
    transaction.cancel();
    vi.advanceTimersByTime(30_000);
    await Promise.resolve();

    expect(await readDurationsMs()).toEqual([300]);
  });
});
