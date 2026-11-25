import type { Frame } from "./types";

export const createBatchToken = (table: string, frames: readonly Frame[]) => {
  const hasher = new Bun.CryptoHasher("sha256");

  frames.forEach((frame) => hasher.update(frame.header));

  return `${table}:${hasher.digest("hex").slice(0, 32)}`;
};
