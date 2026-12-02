import { afterEach, describe, expect, it, vi } from "bun:test";
import type { EventEmitter } from "node:events";

import { handleShutdown } from "./handle-shutdown";

const emitter: EventEmitter = process;
const exitable: { exit: (code?: number) => void } = process;

afterEach(() => {
  vi.restoreAllMocks();
});

describe("handleShutdown", () => {
  it.each([{ sent: ["SIGTERM"] }, { sent: ["SIGINT"] }, { sent: ["SIGTERM", "SIGINT"] }])(
    "should stop the service once and exit cleanly on $sent",
    async ({ sent }) => {
      const listeners = new Map<string, (signal: string) => void>();
      vi.spyOn(emitter, "on").mockImplementation(
        (event: string | symbol, listener: (signal: string) => void) => {
          listeners.set(String(event), listener);
          return emitter;
        },
      );
      const exit = vi.spyOn(exitable, "exit").mockImplementation(() => undefined);
      const stop = vi.fn(() => Promise.resolve());
      handleShutdown({ stop });

      sent.forEach((signal) => listeners.get(signal)?.(signal));
      await Bun.sleep(0);

      expect(stop).toHaveBeenCalledTimes(1);
      expect(exit.mock.calls).toEqual([[0]]);
    },
  );
});
