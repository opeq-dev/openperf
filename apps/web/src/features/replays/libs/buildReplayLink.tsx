import { Link } from "@tanstack/react-router";

interface BuildReplayLinkParams {
  offsetMs?: number;
  sessionId: string;
}

export const buildReplayLink = ({ offsetMs, sessionId }: BuildReplayLinkParams) => (
  <Link
    from="/$organizationSlug"
    params={{ sessionId }}
    search={offsetMs === undefined ? {} : { t: Math.floor(offsetMs / 1000) }}
    to="/$organizationSlug/replays/$sessionId"
  />
);
