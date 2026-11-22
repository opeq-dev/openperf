import { unique } from "radashi";
import { z } from "zod";

import { getProjectQuotaKey } from "./get-project-quota-key";
import { getQueueKeys } from "./get-queue-keys";
import type { QueueRedis } from "./types";

const appendBatchScript = `
local limit = tonumber(ARGV[1])
for i = 3, #KEYS, 2 do
  if tonumber(redis.call('GET', KEYS[i]) or '0') >= limit then
    return {(i - 1) / 2, 0}
  end
end
local quota = tonumber(ARGV[3])
if quota > 0 and tonumber(redis.call('GET', KEYS[1]) or '0') >= quota then
  local ttl = redis.call('PTTL', KEYS[1])
  if ttl < 0 then
    redis.call('PEXPIRE', KEYS[1], ARGV[4])
    ttl = tonumber(ARGV[4])
  end
  return {-2, ttl}
end
local incoming = 0
for i = 6, #ARGV, 2 do
  incoming = incoming + #ARGV[i]
end
local info = redis.call('INFO', 'memory')
local maxmemory = tonumber(string.match(info, '\\nmaxmemory:(%d+)'))
if maxmemory > 0 and tonumber(string.match(info, '\\nused_memory:(%d+)')) + incoming > maxmemory * tonumber(ARGV[2]) then
  return {-1, 0}
end
for i = 5, #ARGV, 2 do
  local queue = tonumber(ARGV[i]) * 2
  redis.call('RPUSH', KEYS[queue], ARGV[i + 1])
  redis.call('INCR', KEYS[queue + 1])
end
if quota > 0 and (redis.call('INCRBY', KEYS[1], incoming) == incoming or redis.call('PTTL', KEYS[1]) < 0) then
  redis.call('PEXPIRE', KEYS[1], ARGV[4])
end
return {0, 0}
`;

interface AppendBatchParams {
  items: readonly { entry: string; table: string }[];
  memoryLimitRatio: number;
  projectId: string;
  projectQuotaBytes: number;
  queueLimit: number;
  redis: QueueRedis;
}

export const appendBatch = async ({
  redis,
  queueLimit,
  memoryLimitRatio,
  projectId,
  projectQuotaBytes,
  items,
}: AppendBatchParams) => {
  const tables = unique(items.map((item) => item.table));

  const [code, retryAfterMs] = z
    .tuple([z.number(), z.number()])
    .parse(
      await redis.send("EVAL", [
        appendBatchScript,
        String(tables.length * 2 + 1),
        getProjectQuotaKey(projectId),
        ...tables.flatMap((table) => [getQueueKeys(table).queue, getQueueKeys(table).depth]),
        String(queueLimit),
        String(memoryLimitRatio),
        String(projectQuotaBytes),
        "60000",
        ...items.flatMap((item) => [String(tables.indexOf(item.table) + 1), item.entry]),
      ]),
    );

  return { code, retryAfterMs };
};
