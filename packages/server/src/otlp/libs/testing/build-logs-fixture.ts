import type { Attributes, Logger } from "@opentelemetry/api";
import { JsonLogsSerializer, ProtobufLogsSerializer } from "@opentelemetry/otlp-transformer";
import { resourceFromAttributes } from "@opentelemetry/resources";
import {
  InMemoryLogRecordExporter,
  LoggerProvider,
  SimpleLogRecordProcessor,
} from "@opentelemetry/sdk-logs";

import type { OtlpFixture } from "./build-trace-fixture";

interface BuildLogsFixtureParams {
  record: (logger: Logger) => void;
  resource: Attributes;
}

export const buildLogsFixture = async ({
  resource,
  record,
}: BuildLogsFixtureParams): Promise<OtlpFixture> => {
  const exporter = new InMemoryLogRecordExporter();

  const provider = new LoggerProvider({
    resource: resourceFromAttributes(resource),
    processors: [new SimpleLogRecordProcessor({ exporter })],
  });

  record(provider.getLogger("fixture"));
  await provider.forceFlush();
  const records = exporter.getFinishedLogRecords();
  await provider.shutdown();

  return {
    json: JsonLogsSerializer.serializeRequest(records) ?? new Uint8Array(),
    protobuf: ProtobufLogsSerializer.serializeRequest(records) ?? new Uint8Array(),
  };
};
