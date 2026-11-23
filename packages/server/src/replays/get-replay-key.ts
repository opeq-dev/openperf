import { REPLAY_PREFIX } from "./constants";

interface GetReplayKeyParams {
  projectId: string;
  segment: number;
  sessionId: string;
  startedAt: number;
}

export const getReplayKey = ({ projectId, segment, sessionId, startedAt }: GetReplayKeyParams) => {
  return `${REPLAY_PREFIX}/${new Date(startedAt).toISOString().slice(0, 10)}/${projectId}/${sessionId}/${segment}.json.gz`;
};
