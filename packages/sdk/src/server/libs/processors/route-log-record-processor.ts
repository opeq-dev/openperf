import type { Context } from "@opentelemetry/api";
import type { LogRecordProcessor, ReadWriteLogRecord } from "@opentelemetry/sdk-logs";

import { INSTRUMENTATION_SCOPE } from "../../../core";

export interface RouteLogRecordProcessorParams {
  errors: LogRecordProcessor;
  logs: LogRecordProcessor;
}

export class RouteLogRecordProcessor implements LogRecordProcessor {
  constructor(private readonly params: RouteLogRecordProcessorParams) {}

  async forceFlush(): Promise<void> {
    await Promise.all([this.params.errors.forceFlush(), this.params.logs.forceFlush()]);
  }

  onEmit(record: ReadWriteLogRecord, context?: Context): void {
    const target =
      record.instrumentationScope.name === INSTRUMENTATION_SCOPE
        ? this.params.errors
        : this.params.logs;
    target.onEmit(record, context);
  }

  async shutdown(): Promise<void> {
    await Promise.all([this.params.errors.shutdown(), this.params.logs.shutdown()]);
  }
}
