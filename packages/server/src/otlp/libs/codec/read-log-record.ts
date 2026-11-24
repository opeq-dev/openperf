import type { ILogRecord } from "../../wire";
import { readAnyValue } from "./read-any-value";
import { readFixed64 } from "./read-fixed64";
import { readKeyValue } from "./read-key-value";
import { readMessage } from "./read-message";

export const readLogRecord = readMessage<ILogRecord>(
  {
    1: ["timeUnixNano", readFixed64],
    2: ["severityNumber", (reader) => reader.int32()],
    3: ["severityText", (reader) => reader.string()],
    5: ["body", readAnyValue],
    6: ["attributes", readKeyValue, "attributes"],
    7: ["droppedAttributesCount", (reader) => reader.uint32()],
    8: ["flags", (reader) => reader.fixed32()],
    9: ["traceId", (reader) => reader.bytes()],
    10: ["spanId", (reader) => reader.bytes()],
    11: ["observedTimeUnixNano", readFixed64],
    12: ["eventName", (reader) => reader.string()],
  },
  () => ({
    timeUnixNano: "0",
    observedTimeUnixNano: "0",
    attributes: [],
    droppedAttributesCount: 0,
  }),
);
