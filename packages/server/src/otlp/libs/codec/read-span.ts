import type { IEvent, ISpan, IStatus } from "../../wire";
import { readFixed64 } from "./read-fixed64";
import { readKeyValue } from "./read-key-value";
import { readMessage } from "./read-message";

const readEvent = readMessage<IEvent>(
  {
    1: ["timeUnixNano", readFixed64],
    2: ["name", (reader) => reader.string()],
    3: ["attributes", readKeyValue, "attributes"],
    4: ["droppedAttributesCount", (reader) => reader.uint32()],
  },
  () => ({ timeUnixNano: "0", name: "", attributes: [], droppedAttributesCount: 0 }),
);

const readStatus = readMessage<IStatus>(
  {
    2: ["message", (reader) => reader.string()],
    3: ["code", (reader) => reader.int32()],
  },
  () => ({ code: 0 }),
);

export const readSpan = readMessage<ISpan>(
  {
    1: ["traceId", (reader) => reader.bytes()],
    2: ["spanId", (reader) => reader.bytes()],
    3: ["traceState", (reader) => reader.string()],
    4: ["parentSpanId", (reader) => reader.bytes()],
    5: ["name", (reader) => reader.string()],
    6: ["kind", (reader) => reader.int32()],
    7: ["startTimeUnixNano", readFixed64],
    8: ["endTimeUnixNano", readFixed64],
    9: ["attributes", readKeyValue, "attributes"],
    10: ["droppedAttributesCount", (reader) => reader.uint32()],
    11: ["events", readEvent, "records"],
    12: ["droppedEventsCount", (reader) => reader.uint32()],
    14: ["droppedLinksCount", (reader) => reader.uint32()],
    15: ["status", readStatus],
    16: ["flags", (reader) => reader.fixed32()],
  },
  () => ({
    traceId: new Uint8Array(),
    spanId: new Uint8Array(),
    name: "",
    kind: 0,
    startTimeUnixNano: "0",
    endTimeUnixNano: "0",
    attributes: [],
    droppedAttributesCount: 0,
    events: [],
    droppedEventsCount: 0,
    links: [],
    droppedLinksCount: 0,
    status: { code: 0 },
  }),
);
