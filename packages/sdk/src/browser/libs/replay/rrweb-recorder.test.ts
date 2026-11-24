import { describe, expect, it, vi } from "bun:test";

import { RrwebRecorder } from "./rrweb-recorder";
import type { RecordFunction, RecordOptions } from "./types";

const createRecord = () => {
  const start = vi.fn<(options: RecordOptions) => () => void>(() => () => undefined);
  const takeFullSnapshot = vi.fn<(isCheckout?: boolean) => void>();
  const record: RecordFunction = Object.assign((options: RecordOptions) => start(options), {
    takeFullSnapshot,
  });

  return { record, start, takeFullSnapshot };
};

describe("RrwebRecorder", () => {
  it("should start recording with the privacy options once the recorder is loaded", async () => {
    const { record, start, takeFullSnapshot } = createRecord();
    const recorder = new RrwebRecorder({
      load: () => Promise.resolve(record),
      options: { maskAllText: false },
    });
    recorder.start({ emit: () => undefined });
    recorder.takeFullSnapshot();
    await Promise.resolve();
    recorder.takeFullSnapshot();

    expect(start.mock.calls[0]?.[0]).toMatchObject({ maskAllInputs: true });
    expect(takeFullSnapshot).toHaveBeenCalledTimes(1);
    expect(takeFullSnapshot).toHaveBeenCalledWith(true);
  });

  it("should not start recording when it was stopped before the recorder loaded", async () => {
    const { record, start } = createRecord();
    const recorder = new RrwebRecorder({
      load: () => Promise.resolve(record),
      options: {},
    });
    recorder.start({ emit: () => undefined });
    recorder.stop();
    await Promise.resolve();

    expect(start).not.toHaveBeenCalled();
  });

  it("should stay silent when the recorder fails to load", async () => {
    const recorder = new RrwebRecorder({
      load: () => Promise.reject(new Error("chunk failed")),
      options: {},
    });
    recorder.start({ emit: () => undefined });
    await Promise.resolve();

    expect(() => recorder.takeFullSnapshot()).not.toThrow();
  });
});
