import { Reader } from "protobufjs";

import type { IInstrumentationScope, Resource } from "../../wire";
import { readKeyValue } from "./read-key-value";
import { readMessage } from "./read-message";
import type { ReadField, SignalLayout } from "./types";

interface CreateProtobufDecoderParams extends SignalLayout {
  readItem: ReadField;
}

const readResource = readMessage<Resource>(
  {
    1: ["attributes", readKeyValue, true],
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
      2: [params.itemKey, params.readItem, true],
      3: ["schemaUrl", (reader) => reader.string()],
    },
    () => ({ [params.itemKey]: [] }),
  );

  const readResourceGroup = readMessage<Record<string, unknown>>(
    {
      1: ["resource", readResource],
      2: [params.scopeKey, readScopeGroup, true],
      3: ["schemaUrl", (reader) => reader.string()],
    },
    () => ({ [params.scopeKey]: [] }),
  );

  const readDocument = readMessage<Record<string, unknown>>(
    { 1: [params.resourceKey, readResourceGroup, true] },
    () => ({ [params.resourceKey]: [] }),
  );

  return (bytes: Uint8Array) => {
    const reader = Reader.create(bytes);
    return readDocument(reader, reader.len);
  };
};
