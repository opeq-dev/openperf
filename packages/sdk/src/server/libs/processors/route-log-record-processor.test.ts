import { LoggerProvider, type LogRecordProcessor } from "@opentelemetry/sdk-logs";
import { describe, expect, it, vi } from "vite-plus/test";

import { INSTRUMENTATION_SCOPE } from "../../../core";
import { RouteLogRecordProcessor } from "./route-log-record-processor";

const createProcessor = () => {
  return {
    forceFlush: vi.fn<LogRecordProcessor["forceFlush"]>(() => Promise.resolve()),
    onEmit: vi.fn<LogRecordProcessor["onEmit"]>(),
    shutdown: vi.fn<LogRecordProcessor["shutdown"]>(() => Promise.resolve()),
  };
};

describe("RouteLogRecordProcessor", () => {
  it.each([
    { target: "errors", scope: INSTRUMENTATION_SCOPE },
    { target: "logs", scope: "@opentelemetry/instrumentation-pino" },
  ])("should hand a record from $scope to the $target processor", ({ target, scope }) => {
    const processors = { errors: createProcessor(), logs: createProcessor() };
    new LoggerProvider({ processors: [new RouteLogRecordProcessor(processors)] })
      .getLogger(scope)
      .emit({ body: "checkout failed" });

    expect(
      Object.entries(processors)
        .filter(([, processor]) => processor.onEmit.mock.calls.length > 0)
        .map(([name]) => name),
    ).toEqual([target]);
  });
});
