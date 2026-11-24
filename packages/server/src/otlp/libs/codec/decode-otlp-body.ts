import { mapValues } from "radashi";
import { z } from "zod";

import type { IExportLogsServiceRequest, IExportTraceServiceRequest } from "../../wire";
import { chargeJsonDocument } from "./charge-json-document";
import { createOtlpBudget } from "./create-otlp-budget";
import { createProtobufDecoder } from "./create-protobuf-decoder";
import { getOtlpEncoding } from "./get-otlp-encoding";
import { MalformedOtlpBodyError } from "./malformed-otlp-body";
import { OversizedOtlpBodyError } from "./oversized-otlp-body";
import { readLogRecord } from "./read-log-record";
import { readSpan } from "./read-span";
import type { OtlpLimits, SignalLayout } from "./types";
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
  try {
    return JSON.parse(typeof body === "string" ? body : new TextDecoder().decode(body));
  } catch {
    throw new MalformedOtlpBodyError();
  }
};

const isSignalDocument = <S extends OtlpSignal>(
  signal: S,
  value: unknown,
): value is SignalDocuments[S] => codecs[signal].schema.safeParse(value).success;

interface DecodeOtlpBodyParams<S extends OtlpSignal> {
  body: string | Uint8Array;
  contentType: string;
  limits: OtlpLimits;
  signal: S;
}

export const decodeOtlpBody = <S extends OtlpSignal>({
  body,
  contentType,
  limits,
  signal,
}: DecodeOtlpBodyParams<S>): SignalDocuments[S] => {
  const encoding = getOtlpEncoding(contentType);

  if (encoding === "json") {
    const document = parseJsonBody(body);
    chargeJsonDocument({ budget: createOtlpBudget(limits), document });

    if (!isSignalDocument(signal, document)) {
      throw new MalformedOtlpBodyError();
    }

    return document;
  }

  if (encoding === "protobuf") {
    try {
      return codecs[signal].decodeProtobuf(bytesOf(body), createOtlpBudget(limits));
    } catch (error) {
      throw error instanceof OversizedOtlpBodyError ? error : new MalformedOtlpBodyError();
    }
  }

  throw new UnsupportedOtlpEncodingError(contentType);
};
