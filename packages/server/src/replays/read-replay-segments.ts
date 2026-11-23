import { buildProjectFilter, readText, type TelemetryContext } from "../platform/clickhouse";
import { getReplayRetentionStart } from "./get-replay-retention-start";

interface ReadReplaySegmentsParams {
  context: TelemetryContext;
  from: number;
  nowMs: number;
  projectIds: readonly string[];
  sessionId: string;
  storage: { file: (key: string) => { bytes: () => Promise<Uint8Array> } };
  to: number;
}

export const readReplaySegments = async ({
  context,
  from,
  nowMs,
  projectIds,
  sessionId,
  storage,
  to,
}: ReadReplaySegmentsParams): Promise<Uint8Array> => {
  const scope = buildProjectFilter(projectIds);
  const rows =
    projectIds.length > 0
      ? await context.clickhouse.read(
          `SELECT storage_key
           FROM replay_segments
           WHERE ${scope.sql} AND session_id = {sessionId:String}
             AND segment BETWEEN {from:UInt32} AND {to:UInt32}
             AND started_at >= parseDateTime64BestEffort({retainedFrom:String}, 3, 'UTC')
           ORDER BY segment
           LIMIT 1 BY segment`,
          {
            ...scope.parameters,
            sessionId,
            from,
            to,
            retainedFrom: getReplayRetentionStart(nowMs),
          },
        )
      : [];
  const payloads = await Promise.all(
    rows.map((row) => storage.file(readText(row.storage_key)).bytes()),
  );

  return Buffer.concat(
    payloads.flatMap((payload) => {
      const length = Buffer.alloc(4);
      length.writeUInt32BE(payload.byteLength);
      return [length, payload];
    }),
  );
};
