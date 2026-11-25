export type Fixed64 = bigint | number | string;

export interface IAnyValue {
  arrayValue?: { values: IAnyValue[] };
  boolValue?: boolean | null;
  bytesValue?: string | Uint8Array;
  doubleValue?: null | number;
  intValue?: null | number;
  kvlistValue?: { values: IKeyValue[] };
  stringValue?: null | string;
}

export interface IEvent {
  attributes: IKeyValue[];
  droppedAttributesCount: number;
  name: string;
  timeUnixNano: Fixed64;
}

export interface IExportLogsServiceRequest {
  resourceLogs?: {
    resource?: Resource;
    schemaUrl?: string;
    scopeLogs: {
      logRecords?: ILogRecord[];
      schemaUrl?: null | string;
      scope?: IInstrumentationScope;
    }[];
  }[];
}

export interface IExportTraceServiceRequest {
  resourceSpans?: {
    resource?: Resource;
    schemaUrl?: string;
    scopeSpans: {
      schemaUrl?: null | string;
      scope?: IInstrumentationScope;
      spans?: ISpan[];
    }[];
  }[];
}

export interface IInstrumentationScope {
  attributes?: IKeyValue[];
  droppedAttributesCount?: number;
  name: string;
  version?: string;
}

export interface IKeyValue {
  key: string;
  value: IAnyValue;
}

export interface ILogRecord {
  attributes: IKeyValue[];
  body?: IAnyValue;
  droppedAttributesCount: number;
  eventName?: string;
  flags?: number;
  observedTimeUnixNano: Fixed64;
  severityNumber?: number;
  severityText?: string;
  spanId?: string | Uint8Array;
  timeUnixNano: Fixed64;
  traceId?: string | Uint8Array;
}

export interface ISpan {
  attributes: IKeyValue[];
  droppedAttributesCount: number;
  droppedEventsCount: number;
  droppedLinksCount: number;
  endTimeUnixNano: Fixed64;
  events: IEvent[];
  flags?: number;
  kind: number;
  links: {
    attributes: IKeyValue[];
    droppedAttributesCount: number;
    flags?: number;
    spanId: string | Uint8Array;
    traceId: string | Uint8Array;
    traceState?: string;
  }[];
  name: string;
  parentSpanId?: string | Uint8Array;
  spanId: string | Uint8Array;
  startTimeUnixNano: Fixed64;
  status: IStatus;
  traceId: string | Uint8Array;
  traceState?: null | string;
}

export interface IStatus {
  code: number;
  message?: string;
}

export interface Resource {
  attributes: IKeyValue[];
  droppedAttributesCount: number;
  schemaUrl?: string;
}
