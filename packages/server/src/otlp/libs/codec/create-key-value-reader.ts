import type { IAnyValue, IKeyValue } from "../../wire";
import type { ReadField } from "./types";

export const createKeyValueReader =
  (readValue: ReadField<IAnyValue>): ReadField<IKeyValue> =>
  (reader, budget) => {
    let key = "";
    let value: IAnyValue = {};
    const length = reader.uint32();
    const end = reader.pos + length;

    while (reader.pos < end) {
      const tag = reader.uint32();

      switch (tag >>> 3) {
        case 1: {
          key = reader.string();
          break;
        }
        case 2: {
          value = readValue(reader, budget);
          break;
        }
        default: {
          reader.skipType(tag & 7);
        }
      }
    }

    return { key, value };
  };
