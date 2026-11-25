import { FRAME_HEADER_BYTES } from "./constants";

interface WriteFrameHeaderParams {
  enqueuedAt: number;
  key?: Uint8Array | undefined;
  offset: number;
  rows: number;
  size: number;
  target: Buffer;
}

export const writeFrameHeader = ({
  target,
  offset,
  size,
  rows,
  key,
  enqueuedAt,
}: WriteFrameHeaderParams) => {
  const payload = offset + FRAME_HEADER_BYTES;

  target.writeUInt32LE(size, offset);
  target.writeUInt32LE(rows, offset + 4);
  target.writeBigUInt64LE(Bun.hash.xxHash3(target.subarray(payload, payload + size)), offset + 8);
  target.fill(0, offset + 16, offset + 24);

  if (key) {
    target.set(key, offset + 16);
  }

  target.writeDoubleLE(enqueuedAt, offset + 24);
  target.writeUInt32LE(Bun.hash.crc32(target.subarray(offset, offset + 32)), offset + 32);
};
