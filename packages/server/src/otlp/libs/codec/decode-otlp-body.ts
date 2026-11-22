import { mapValues } from "radashi";
import { z } from "zod";

import type { IExportLogsServiceRequest, IExportTraceServiceRequest } from "../../wire";
import { createProtobufDecoder } from "./create-protobuf-decoder";
import { getOtlpEncoding } from "./get-otlp-encoding";
import { MalformedOtlpBodyError } from "./malformed-otlp-body";
import { readLogRecord } from "./read-log-record";
import { readSpan } from "./read-span";
import type { SignalLayout } from "./types";
import { UnsupportedOtlpEncodingError } from "./unsupported-otlp-encoding";

type OtlpSignal = keyof SignalDocuments;

interface SignalDocuments {
  logs: IExportLogsServiceRequest;
  traces: IExportTraceServiceRequest;
}

const documentSchema = (layout: SignalLayout) =>
  z.looseObject({
    [layout.resourceKey]: z
      .array(
        z.looseObject({
          [layout.scopeKey]: z
            .array(z.looseObject({ [layout.itemKey]: z.array(z.looseObject({})).optional() }))
            .optional(),
        }),
      )
      .optional(),
  });

const codecs = mapValues(
  {
    logs: {
      resourceKey: "resourceLogs",
      scopeKey: "scopeLogs",
      itemKey: "logRecords",
      readItem: readLogRecord,
    },
    traces: {
      resourceKey: "resourceSpans",
      scopeKey: "scopeSpans",
      itemKey: "spans",
      readItem: readSpan,
    },
  },
  (layout) => ({ schema: documentSchema(layout), decodeProtobuf: createProtobufDecoder(layout) }),
);

const bytesOf = (body: string | Uint8Array) => {
  return typeof body === "string" ? new TextEncoder().encode(body) : body;
};

const parseJsonBody = (body: string | Uint8Array): unknown => {
  return JSON.parse(typeof body === "string" ? body : new TextDecoder().decode(body)) as unknown;
};

const isSignalDocument = <S extends OtlpSignal>(
  signal: S,
  value: unknown,
): value is SignalDocuments[S] => codecs[signal].schema.safeParse(value).success;

interface DecodeOtlpBodyParams<S extends OtlpSignal> {
  body: string | Uint8Array;
  contentType: string;
  signal: S;
}

export const decodeOtlpBody = <S extends OtlpSignal>({
  body,
  contentType,
  signal,
}: DecodeOtlpBodyParams<S>): SignalDocuments[S] => {
  const encoding = getOtlpEncoding(contentType);

  if (encoding === "json") {
    const document = parseJsonBody(body);

    if (!isSignalDocument(signal, document)) {
      throw new MalformedOtlpBodyError();
    }

    return document;
  }

  if (encoding === "protobuf") {
    try {
      return codecs[signal].decodeProtobuf(bytesOf(body));
    } catch {
      throw new MalformedOtlpBodyError();
    }
  }

  throw new UnsupportedOtlpEncodingError(contentType);
};
