import { Writer } from "protobufjs";

export const encodeAttribute = (key: string, value: string) =>
  Writer.create()
    .uint32(10)
    .string(key)
    .uint32(18)
    .bytes(Writer.create().uint32(10).string(value).finish())
    .finish();
