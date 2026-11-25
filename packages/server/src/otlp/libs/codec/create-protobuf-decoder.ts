import { Reader } from "protobufjs";

import type { IInstrumentationScope, Resource } from "../../wire";
import { readKeyValue } from "./read-key-value";
import { readMessage } from "./read-message";
import type { OtlpBudget, ReadField, SignalLayout } from "./types";

interface CreateProtobufDecoderParams extends SignalLayout {
  readItem: ReadField;
}

const readResource = readMessage<Resource>(
  {
    1: ["attributes", readKeyValue, "attributes"],
    2: ["droppedAttributesCount", (reader) => reader.uint32()],
  },
  () => ({ attributes: [], droppedAttributesCount: 0 }),
);

const readScope = readMessage<IInstrumentationScope>(
  {
    1: ["name", (reader) => reader.string()],
    2: ["version", (reader) => reader.string()],
  },
  () => ({ name: "" }),
);

export const createProtobufDecoder = (params: CreateProtobufDecoderParams) => {
  const readScopeGroup = readMessage<Record<string, unknown>>(
    {
      1: ["scope", readScope],
      2: [params.itemKey, params.readItem, "records"],
      3: ["schemaUrl", (reader) => reader.string()],
    },
    () => ({ [params.itemKey]: [] }),
  );

  const readResourceGroup = readMessage<Record<string, unknown>>(
    {
      1: ["resource", readResource],
      2: [params.scopeKey, readScopeGroup, "records"],
      3: ["schemaUrl", (reader) => reader.string()],
    },
    () => ({ [params.scopeKey]: [] }),
  );

  return (bytes: Uint8Array, budget: OtlpBudget) => {
    const reader = Reader.create(Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength));
    const groups: unknown[] = [];

    while (reader.pos < reader.len) {
      const tag = reader.uint32();

      if (tag >>> 3 === 1) {
        budget.take("records");
        groups.push(readResourceGroup(reader, budget));
      } else {
        reader.skipType(tag & 7);
      }
    }

    return { [params.resourceKey]: groups };
  };
};
