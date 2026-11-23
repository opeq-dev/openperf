import { REPLAY_RETENTION_DAYS } from "./constants";

export const getReplayRetentionStart = (nowMs: number): string => {
  return new Date(nowMs - REPLAY_RETENTION_DAYS * 86_400_000).toISOString();
};
