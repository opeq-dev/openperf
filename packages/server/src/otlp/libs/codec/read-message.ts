import type { Reader } from "protobufjs";

import type { FieldTable, OtlpBudget, ReadField } from "./types";

export const readMessage =
  <T extends object>(fields: FieldTable<T>, create: () => T): ReadField<T> =>
  (reader: Reader, budget: OtlpBudget) => {
    let target = create();
    const length = reader.uint32();
    const end = reader.pos + length;

    while (reader.pos < end) {
      const tag = reader.uint32();
      const field = fields[tag >>> 3];

      if (field === undefined) {
        reader.skipType(tag & 7);
      } else if (typeof field === "function") {
        target = field(reader, budget);
      } else if (field.length === 2) {
        target[field[0]] = field[1](reader, budget);
      } else {
        budget.take(field[2]);
        const list = target[field[0]];

        if (Array.isArray(list)) {
          list.push(field[1](reader, budget));
        }
      }
    }

    return target;
  };
