export interface ReplayBreadcrumbPayload {
  category: string;
  data: Record<string, boolean | number | string>;
  level: string;
  message: string;
}

export interface ReplayErrorPayload {
  message: string;
  type: string;
}

export interface ReplaySegmentHeader {
  activeMs: number;
  clicks: number;
  endedAt: number;
  environment?: string;
  errors: number;
  release?: string;
  segment: number;
  sessionId: string;
  startedAt: number;
  url: string;
  user?: ReplayUser;
  viewport: ReplayViewport;
}

interface ReplayUser {
  avatar?: string;
  email?: string;
  id?: string;
  name?: string;
  url?: string;
}

interface ReplayViewport {
  height: number;
  width: number;
}
