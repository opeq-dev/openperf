import type { Attributes, Tracer } from "@opentelemetry/api";
import { JsonTraceSerializer, ProtobufTraceSerializer } from "@opentelemetry/otlp-transformer";
import { resourceFromAttributes } from "@opentelemetry/resources";
import {
  InMemorySpanExporter,
  SimpleSpanProcessor,
  TracerProvider,
} from "@opentelemetry/sdk-trace";

export interface OtlpFixture {
  json: Uint8Array;
  protobuf: Uint8Array;
}

interface BuildTraceFixtureParams {
  record: (tracer: Tracer) => void;
  resource: Attributes;
}

export const buildTraceFixture = async ({
  resource,
  record,
}: BuildTraceFixtureParams): Promise<OtlpFixture> => {
  const exporter = new InMemorySpanExporter();

  const provider = new TracerProvider({
    resource: resourceFromAttributes(resource),
    spanProcessors: [new SimpleSpanProcessor({ exporter })],
  });

  record(provider.getTracer("fixture"));
  await provider.forceFlush();
  const spans = exporter.getFinishedSpans();
  await provider.shutdown();

  return {
    json: JsonTraceSerializer.serializeRequest(spans) ?? new Uint8Array(),
    protobuf: ProtobufTraceSerializer.serializeRequest(spans) ?? new Uint8Array(),
  };
};
