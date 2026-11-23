import { toRow } from "../platform/clickhouse";
import { type ReplaySegment, replaySegment } from "./replay-segment";

export const serializeReplaySegment = (segment: ReplaySegment) => toRow(replaySegment, segment);
