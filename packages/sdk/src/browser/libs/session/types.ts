export interface Session {
  id: string;
  mode: SessionMode;
  seenAtMs: number;
  segment: number;
  startedAtMs: number;
}

export type SessionMode = "error" | "off" | "session";
