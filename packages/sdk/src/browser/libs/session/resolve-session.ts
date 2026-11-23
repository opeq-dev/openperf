import { REPLAY_MAX_SESSION_MS } from "@openperf/shared/replays";

import { createHexId } from "../../../core";
import { SESSION_IDLE_TIMEOUT_MS } from "./constants";
import { readSession } from "./read-session";
import type { Session, SessionMode } from "./types";
import { writeSession } from "./write-session";

export interface ResolveSessionParams {
  nowMs: number;
  onErrorSampleRate: number;
  sessionSampleRate: number;
}

const pickMode = ({ onErrorSampleRate, sessionSampleRate }: ResolveSessionParams): SessionMode => {
  if (Math.random() < sessionSampleRate) {
    return "session";
  }

  return Math.random() < onErrorSampleRate ? "error" : "off";
};

export const resolveSession = (params: ResolveSessionParams): Session => {
  const stored = readSession();
  const session: Session =
    stored &&
    params.nowMs - stored.seenAtMs < SESSION_IDLE_TIMEOUT_MS &&
    params.nowMs - stored.startedAtMs < REPLAY_MAX_SESSION_MS
      ? { ...stored, seenAtMs: params.nowMs }
      : {
          id: createHexId(16),
          mode: pickMode(params),
          seenAtMs: params.nowMs,
          segment: 0,
          startedAtMs: params.nowMs,
        };

  writeSession(session);
  return session;
};
