import type { Reader } from "protobufjs";

import type { IAnyValue, IKeyValue } from "../../wire";
import { createKeyValueReader } from "./create-key-value-reader";
import { OversizedOtlpBodyError } from "./oversized-otlp-body";
import type { OtlpBudget, ReadField } from "./types";

interface ReadValuesParams<T> {
  budget: OtlpBudget;
  read: ReadField<T>;
  reader: Reader;
}

const MAX_VALUE_DEPTH = 32;

let depth = 0;

let readKeyValue: ReadField<IKeyValue> | undefined;

const readIntValue = (reader: Reader): IAnyValue => {
  const value = reader.int64();
  const number = value.high * 2 ** 32 + (value.low >>> 0);

  return Number.isSafeInteger(number)
    ? { intValue: number }
    : { stringValue: ((BigInt(value.high) << 32n) | BigInt(value.low >>> 0)).toString() };
};

const readValues = <T>({ reader, budget, read }: ReadValuesParams<T>): { values: T[] } => {
  const values: T[] = [];
  const length = reader.uint32();
  const end = reader.pos + length;

  while (reader.pos < end) {
    const tag = reader.uint32();

    if (tag >>> 3 === 1) {
      budget.take("attributes");
      values.push(read(reader, budget));
    } else {
      reader.skipType(tag & 7);
    }
  }

  return { values };
};

export const readAnyValue: ReadField<IAnyValue> = (reader, budget) => {
  if (depth > MAX_VALUE_DEPTH) {
    throw new OversizedOtlpBodyError({ kind: "nesting levels", limit: MAX_VALUE_DEPTH });
  }

  depth += 1;

  try {
    let value: IAnyValue = {};
    const length = reader.uint32();
    const end = reader.pos + length;

    while (reader.pos < end) {
      const tag = reader.uint32();

      switch (tag >>> 3) {
        case 1: {
          value = { stringValue: reader.string() };
          break;
        }
        case 2: {
          value = { boolValue: reader.bool() };
          break;
        }
        case 3: {
          value = readIntValue(reader);
          break;
        }
        case 4: {
          value = { doubleValue: reader.double() };
          break;
        }
        case 5: {
          value = { arrayValue: readValues({ reader, budget, read: readAnyValue }) };
          break;
        }
        case 6: {
          readKeyValue ??= createKeyValueReader(readAnyValue);
          value = { kvlistValue: readValues({ reader, budget, read: readKeyValue }) };
          break;
        }
        case 7: {
          value = { bytesValue: reader.bytes() };
          break;
        }
        default: {
          reader.skipType(tag & 7);
        }
      }
    }

    return value;
  } finally {
    depth -= 1;
  }
};
