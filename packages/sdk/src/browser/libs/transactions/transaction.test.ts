import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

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

    await vi.advanceTimersByTimeAsync(400);
    done();
    await vi.advanceTimersByTimeAsync(999);
    expect(await readDurationsMs()).toEqual([]);

    await vi.advanceTimersByTimeAsync(1);
    expect(await readDurationsMs()).toEqual([400]);
  });

  it("should end at the last finished activity when another one outlives its timeout", async () => {
    const { readDurationsMs, transaction } = startTransaction();
    const load = transaction.startActivity();
    transaction.startActivity(15_000);

    await vi.advanceTimersByTimeAsync(2000);
    load();
    await vi.advanceTimersByTimeAsync(13_999);
    expect(await readDurationsMs()).toEqual([]);

    await vi.advanceTimersByTimeAsync(1001);
    expect(await readDurationsMs()).toEqual([2000]);
  });

  it("should end when the only activity outlives its timeout", async () => {
    const { readDurationsMs, transaction } = startTransaction();
    transaction.startActivity(15_000);

    await vi.advanceTimersByTimeAsync(16_000);

    expect(await readDurationsMs()).toEqual([15_000]);
  });

  it("should end at the final timeout while an activity is still open", async () => {
    const { readDurationsMs, transaction } = startTransaction();
    transaction.startActivity();

    await vi.advanceTimersByTimeAsync(30_000);

    expect(await readDurationsMs()).toEqual([30_000]);
  });
});
