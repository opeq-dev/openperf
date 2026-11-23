import { readSession } from "./read-session";
import { writeSession } from "./write-session";

export const touchSession = (nowMs: number): void => {
  const stored = readSession();

  if (stored) {
    writeSession({ ...stored, seenAtMs: nowMs });
  }
};
