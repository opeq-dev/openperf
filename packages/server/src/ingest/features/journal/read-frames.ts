import { FRAME_HEADER_BYTES } from "./constants";
import type { Frame } from "./types";

interface ReadFramesResult {
  frames: Frame[];
  needed: number;
  read: number;
  status: "corrupt" | "end" | "incomplete" | "limit";
}

export const readFrames = (bytes: Buffer, maxFrames: number): ReadFramesResult => {
  const frames: Frame[] = [];
  let read = 0;

  while (read < bytes.byteLength) {
    if (frames.length >= maxFrames) {
      return { frames, read, status: "limit", needed: 0 };
    }

    if (bytes.byteLength - read < FRAME_HEADER_BYTES) {
      return { frames, read, status: "incomplete", needed: FRAME_HEADER_BYTES };
    }

    const header = bytes.subarray(read, read + FRAME_HEADER_BYTES);

    if (Bun.hash.crc32(header.subarray(0, 32)) !== header.readUInt32LE(32)) {
      return { frames, read, status: "corrupt", needed: 0 };
    }

    const size = FRAME_HEADER_BYTES + header.readUInt32LE(0);

    if (bytes.byteLength - read < size) {
      return { frames, read, status: "incomplete", needed: size };
    }

    const payload = bytes.subarray(read + FRAME_HEADER_BYTES, read + size);

    if (Bun.hash.xxHash3(payload) !== header.readBigUInt64LE(8)) {
      return { frames, read, status: "corrupt", needed: 0 };
    }

    frames.push({
      header,
      payload,
      rows: header.readUInt32LE(4),
      keyHigh: header.readUInt32LE(16),
      keyLow: header.readUInt32LE(20),
      enqueuedAt: header.readDoubleLE(24),
    });

    read += size;
  }

  return { frames, read, status: "end", needed: 0 };
};
