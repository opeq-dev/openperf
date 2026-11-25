import type { Reader } from "protobufjs";

export const readFixed64 = (reader: Reader): bigint => {
  const { buf, pos } = reader;
  reader.skip(8);

  return buf instanceof Buffer
    ? buf.readBigUInt64LE(pos)
    : new DataView(buf.buffer, buf.byteOffset, buf.byteLength).getBigUint64(pos, true);
};
