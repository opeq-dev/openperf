import type { Reader } from "protobufjs";

export const readFixed64 = (reader: Reader): string => {
  const low = BigInt(reader.fixed32());
  return ((BigInt(reader.fixed32()) << 32n) | low).toString();
};
