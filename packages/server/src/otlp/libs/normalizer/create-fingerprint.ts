import { createHash } from "node:crypto";

import type { StackFrame } from "@openperf/stacktrace";

import { FINGERPRINT_FRAME_LIMIT } from "./constants";

const replaceDynamicParts = (value: string) =>
  value
    .replaceAll(/[0-9a-f]{8}-[0-9a-f-]{27,}/giu, "<uuid>")
    .replaceAll(/0x[0-9a-f]+/giu, "<hex>")
    .replaceAll(/[.-][0-9a-z]{8,}(?=\.[a-z0-9]{1,7}(?:$|[.?#):]))/giu, ".<hash>")
    .replaceAll(/:\d+:\d+/gu, ":<line>:<column>")
    .replaceAll(/\b\d{2,}\b/gu, "<number>")
    .trim();

interface ReadFingerprintLinesParams {
  frames: readonly StackFrame[];
  message: string;
  stack: null | string;
}

const readFingerprintLines = ({ frames, message, stack }: ReadFingerprintLinesParams) => {
  if (frames.length > 0) {
    const appFrames = frames.filter((frame) => frame.inApp);

    return (appFrames.length > 0 ? appFrames : frames)
      .slice(0, FINGERPRINT_FRAME_LIMIT)
      .map((frame) => frame.signature);
  }

  const lines = stack?.split("\n").slice(1, 1 + FINGERPRINT_FRAME_LIMIT) ?? [];
  return (lines.length > 0 ? lines : [message]).map((line) => replaceDynamicParts(line));
};

interface CreateFingerprintParams {
  explicit?: string;
  frames: readonly StackFrame[];
  message: string;
  stack: null | string;
  type: string;
}

export const createFingerprint = ({
  type,
  message,
  stack,
  frames,
  explicit,
}: CreateFingerprintParams) => {
  if (explicit) {
    return explicit;
  }

  return createHash("sha256")
    .update([type, ...readFingerprintLines({ frames, message, stack })].join("\n"))
    .digest("hex");
};
