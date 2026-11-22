import type { Reader } from "protobufjs";

import type { IAnyValue, IKeyValue } from "../../wire";
import { readMessage } from "./read-message";
import type { ReadField, ReadMessage } from "./types";

const readIntValue = (reader: Reader): IAnyValue => {
  const value = reader.int64();
  const number = value.high * 2 ** 32 + (value.low >>> 0);

  return Number.isSafeInteger(number)
    ? { intValue: number }
    : { stringValue: ((BigInt(value.high) << 32n) | BigInt(value.low >>> 0)).toString() };
};

const readValues = (key: "arrayValue" | "kvlistValue", read: ReadField): ReadField<IAnyValue> => {
  const readList = readMessage<{ values: unknown[] }>({ 1: ["values", read, true] }, () => ({
    values: [],
  }));

  return (reader) => ({ [key]: readList(reader) });
};

export const readAnyValue: ReadMessage<IAnyValue> = readMessage<IAnyValue>(
  {
    1: (reader) => ({ stringValue: reader.string() }),
    2: (reader) => ({ boolValue: reader.bool() }),
    3: readIntValue,
    4: (reader) => ({ doubleValue: reader.double() }),
    5: readValues("arrayValue", (reader) => readAnyValue(reader)),
    6: readValues(
      "kvlistValue",
      readMessage<IKeyValue>(
        {
          1: ["key", (reader) => reader.string()],
          2: ["value", (reader) => readAnyValue(reader)],
        },
        () => ({ key: "", value: {} }),
      ),
    ),
    7: (reader) => ({ bytesValue: reader.bytes() }),
  },
  () => ({}),
);
