import { afterEach, describe, expect, it, vi } from "bun:test";
import type { EventEmitter } from "node:events";

import { configureLogging } from "./configure-logging";
import { recordLogs } from "./libs/testing";
import { logger } from "./logger";

const emitter: EventEmitter = process;
const exitable: { exit: (code?: number) => void } = process;
const { level } = logger;

const captureListeners = () => {
  const listeners = new Map<string, (error: unknown) => void>();
  vi.spyOn(emitter, "on").mockImplementation(
    (event: string | symbol, listener: (error: unknown) => void) => {
      listeners.set(String(event), listener);
      return emitter;
    },
  );

  return listeners;
};

afterEach(() => {
  vi.restoreAllMocks();
  logger.level = level;
});

describe("configureLogging", () => {
  it("should set the level of the shared logger", () => {
    captureListeners();

    configureLogging({ level: "error" });

    expect(logger.level).toBe("error");
  });

  it.each([
    { event: "uncaughtException", msg: "Uncaught exception" },
    { event: "unhandledRejection", msg: "Unhandled rejection" },
  ])("should log a fatal record and exit with 1 on $event", ({ event, msg }) => {
    const listeners = captureListeners();
    const exit = vi.spyOn(exitable, "exit").mockImplementation(() => undefined);
    configureLogging({ level: "warn" });
    const readLogs = recordLogs();

    listeners.get(event)?.(new Error("boom"));

    expect(readLogs()).toContainEqual(expect.objectContaining({ level: "fatal", msg }));
    expect(exit).toHaveBeenCalledWith(1);
  });
});
