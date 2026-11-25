import { unique } from "radashi";
import { z } from "zod";

import { FORWARD_MARKER_MS } from "./constants";
import { getQueueKeys } from "./get-queue-keys";
import type { QueueRedis } from "./types";

const appendBatchScript = `
if redis.call('EXISTS', KEYS[1]) == 1 then
  return 0
end
local limit = tonumber(ARGV[1])
for i = 3, #KEYS, 2 do
  if tonumber(redis.call('GET', KEYS[i]) or '0') >= limit then
    return (i - 1) / 2
  end
end
local incoming = 0
for i = 5, #ARGV, 2 do
  incoming = incoming + #ARGV[i]
end
local info = redis.call('INFO', 'memory')
local maxmemory = tonumber(string.match(info, '\\nmaxmemory:(%d+)'))
if maxmemory > 0 and tonumber(string.match(info, '\\nused_memory:(%d+)')) + incoming > maxmemory * tonumber(ARGV[2]) then
  return -1
end
for i = 4, #ARGV, 2 do
  local queue = tonumber(ARGV[i]) * 2
  redis.call('RPUSH', KEYS[queue], ARGV[i + 1])
  redis.call('INCR', KEYS[queue + 1])
end
redis.call('SET', KEYS[1], '1', 'PX', ARGV[3])
return 0
`;

interface AppendBatchParams {
  items: readonly { entry: string; table: string }[];
  memoryLimitRatio: number;
  queueLimit: number;
  redis: QueueRedis;
  token: string;
}

export const appendBatch = async ({
  redis,
  queueLimit,
  memoryLimitRatio,
  token,
  items,
}: AppendBatchParams) => {
  const tables = unique(items.map((item) => item.table));

  return z
    .number()
    .parse(
      await redis.send("EVAL", [
        appendBatchScript,
        String(tables.length * 2 + 1),
        `ingest:forwarded:${token}`,
        ...tables.flatMap((table) => [getQueueKeys(table).queue, getQueueKeys(table).depth]),
        String(queueLimit),
        String(memoryLimitRatio),
        String(FORWARD_MARKER_MS),
        ...items.flatMap((item) => [String(tables.indexOf(item.table) + 1), item.entry]),
      ]),
    );
};
