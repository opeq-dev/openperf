import { z } from "zod";

export const replaySegment = z.object({
  projectId: z.string(),
  sessionId: z.string(),
  segment: z.number().int(),
  startedAt: z.iso.datetime(),
  endedAt: z.iso.datetime(),
  storageKey: z.string(),
  sizeBytes: z.number().int(),
  url: z.string(),
  clicks: z.number().int(),
  errors: z.number().int(),
  activeMs: z.number().int(),
  environment: z.string(),
  version: z.string(),
  userId: z.string(),
  userName: z.string(),
  userEmail: z.string(),
  userAvatar: z.string(),
  userUrl: z.string(),
  browserName: z.string(),
  browserVersion: z.string(),
  osName: z.string(),
  viewportWidth: z.number().int(),
  viewportHeight: z.number().int(),
});

export type ReplaySegment = z.infer<typeof replaySegment>;
