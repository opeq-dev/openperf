import { tryit } from "radashi";
import { z } from "zod";

import { decodeEntry } from "./decode-entry";
import { getQueueKeys } from "./get-queue-keys";
import { type QueueBatch, queueBatchSchema } from "./queue-batch-schema";
import type { QueueRedis } from "./types";

const queueStateScript = `#!lua flags=allow-oom
local operation = ARGV[1]
local now = tonumber(ARGV[2])
local owner = ARGV[3]
local lease = tonumber(ARGV[4])
local id = ARGV[5]
if operation == 'claim' then
  local expired = redis.call('ZRANGEBYSCORE', KEYS[3], '-inf', now, 'LIMIT', 0, 1)
  local due = {}
  local raw = #expired > 0 and redis.call('HGET', KEYS[2], expired[1])
  if not raw then
    due = redis.call('ZRANGEBYSCORE', KEYS[4], '-inf', now, 'LIMIT', 0, 1)
    raw = #due > 0 and redis.call('HGET', KEYS[2], due[1])
  end
  local batch = nil
  if raw then
    batch = cjson.decode(raw)
  else
    local entries = KEYS[7] .. ':' .. id
    local bytes = 0
    local count = 0
    while count < tonumber(ARGV[6]) do
      local entry = redis.call('LMOVE', KEYS[1], entries, 'LEFT', 'RIGHT')
      if not entry then break end
      if count > 0 and bytes + #entry > tonumber(ARGV[7]) then
        redis.call('LMOVE', entries, KEYS[1], 'RIGHT', 'LEFT')
        break
      end
      bytes = bytes + #entry
      count = count + 1
    end
    if count == 0 then return nil end
    batch = {id = id, rejections = 0, count = count}
  end
  batch.owner = owner
  local encoded = cjson.encode(batch)
  redis.call('HSET', KEYS[2], batch.id, encoded)
  redis.call('ZADD', KEYS[3], now + lease, batch.id)
  if #due > 0 then redis.call('ZREM', KEYS[4], due[1]) end
  return encoded
end
local raw = redis.call('HGET', KEYS[2], id)
if not raw then return 0 end
local batch = cjson.decode(raw)
local expires = tonumber(redis.call('ZSCORE', KEYS[3], id) or '0')
if batch.owner ~= owner or expires <= now then return 0 end
if operation == 'renew' then
  redis.call('ZADD', KEYS[3], now + lease, id)
  return 1
end
if operation == 'progress' then
  batch.landed = batch.landed or {}
  table.insert(batch.landed, ARGV[6])
  redis.call('HSET', KEYS[2], id, cjson.encode(batch))
  return 1
end
if operation == 'release' or operation == 'reject' then
  batch.failedAt = now
  if operation == 'release' then
    batch.rejections = 0
    batch.firstRejectedAt = nil
  else
    batch.rejections = batch.rejections + 1
    batch.firstRejectedAt = batch.firstRejectedAt or now
  end
  redis.call('HSET', KEYS[2], id, cjson.encode(batch))
  redis.call('ZADD', KEYS[4], ARGV[6], id)
  redis.call('ZREM', KEYS[3], id)
  return 1
end
local entries = KEYS[7] .. ':' .. id
if operation == 'dead' then
  if redis.call('LLEN', KEYS[5]) + batch.count > tonumber(ARGV[6]) then return 2 end
  local records = {}
  local bytes = 0
  for _, entry in ipairs(redis.call('LRANGE', entries, 0, -1)) do
    local record = cjson.encode({
      reason = 'rejected',
      error = ARGV[8],
      deadAt = now,
      firstRejectedAt = batch.firstRejectedAt,
      rejections = batch.rejections + 1,
      entry = entry,
    })
    bytes = bytes + #record
    table.insert(records, record)
  end
  local maxmemory = tonumber(string.match(redis.call('INFO', 'memory'), '\\nmaxmemory:(%d+)'))
  local held = redis.call('MEMORY', 'USAGE', KEYS[5], 'SAMPLES', '0') or 0
  if maxmemory > 0 and held + bytes > maxmemory * tonumber(ARGV[7]) then return 2 end
  for _, record in ipairs(records) do
    redis.call('RPUSH', KEYS[5], record)
  end
elseif operation == 'ack' then
  for _, entry in ipairs(cjson.decode(ARGV[6])) do
    redis.call('RPUSH', KEYS[5], cjson.encode({reason = 'malformed', deadAt = now, entry = entry}))
  end
else
  return redis.error_reply('Invalid ingest queue operation')
end
redis.call('DECRBY', KEYS[6], batch.count)
redis.call('UNLINK', entries)
redis.call('HDEL', KEYS[2], id)
redis.call('ZREM', KEYS[3], id)
return 1
`;

interface ClaimParams {
  maxBytes: number;
  maxEntries: number;
  table: string;
}

interface DeadLetterBounds {
  deadLetterLimit: number;
  deadLetterMemoryRatio: number;
}

interface ExecuteParams {
  args?: string[];
  batch?: QueueBatch;
  operation: "ack" | "claim" | "dead" | "progress" | "reject" | "release" | "renew";
  table: string;
}

interface ProgressParams {
  batch: QueueBatch;
  landed: string;
  table: string;
}

type SettleParams = { batch: QueueBatch; table: string } & (
  | { error: string; operation: "dead" }
  | { malformed: string[]; operation: "ack" }
  | { operation: "reject" | "release"; retryAt: number }
);

type SettleResult = "full" | "lost" | "settled";

const getSettleArgs = (params: SettleParams, bounds: DeadLetterBounds) => {
  if (params.operation === "ack") {
    return [JSON.stringify(params.malformed)];
  }

  if (params.operation === "dead") {
    return [String(bounds.deadLetterLimit), String(bounds.deadLetterMemoryRatio), params.error];
  }

  return [String(params.retryAt)];
};

export class DurableQueue {
  constructor(
    private readonly params: DeadLetterBounds & {
      leaseMs: number;
      now: () => number;
      redis: QueueRedis;
    },
  ) {}

  private execute({ table, operation, batch, args = [] }: ExecuteParams) {
    const keys = getQueueKeys(table);

    return this.params.redis.send("EVAL", [
      queueStateScript,
      "7",
      keys.queue,
      keys.processing,
      keys.leases,
      keys.retry,
      keys.dead,
      keys.depth,
      keys.batches,
      operation,
      String(this.params.now()),
      batch?.owner ?? crypto.randomUUID(),
      String(this.params.leaseMs),
      batch?.id ?? crypto.randomUUID(),
      ...args,
    ]);
  }

  async claim({ table, maxEntries, maxBytes }: ClaimParams): Promise<QueueBatch | undefined> {
    const reply = await this.execute({
      table,
      operation: "claim",
      args: [String(maxEntries), String(maxBytes)],
    });

    if (typeof reply !== "string") {
      return undefined;
    }

    const batch = queueBatchSchema.parse(JSON.parse(reply));

    return {
      ...batch,
      entries: z
        .array(z.string())
        .parse(
          await this.params.redis.send("LRANGE", [
            `${getQueueKeys(table).batches}:${batch.id}`,
            "0",
            "-1",
          ]),
        ),
    };
  }

  async renew(table: string, batch: QueueBatch): Promise<boolean> {
    return Number(await this.execute({ table, batch, operation: "renew" })) === 1;
  }

  async progress({ table, batch, landed }: ProgressParams): Promise<boolean> {
    return (
      Number(await this.execute({ table, batch, operation: "progress", args: [landed] })) === 1
    );
  }

  async settle(params: SettleParams): Promise<SettleResult> {
    const reply = Number(
      await this.execute({
        table: params.table,
        batch: params.batch,
        operation: params.operation,
        args: getSettleArgs(params, this.params),
      }),
    );

    if (reply === 2) {
      return "full";
    }

    return reply === 1 ? "settled" : "lost";
  }

  async stats(table: string) {
    const keys = getQueueKeys(table);
    const [pending, retry, dead, deadBytes, inFlight, head] = await Promise.all([
      this.params.redis.send("LLEN", [keys.queue]),
      this.params.redis.send("ZCARD", [keys.retry]),
      this.params.redis.send("LLEN", [keys.dead]),
      this.params.redis.send("MEMORY", ["USAGE", keys.dead, "SAMPLES", "0"]),
      this.params.redis.send("ZCARD", [keys.leases]),
      this.params.redis.send("LINDEX", [keys.queue, "0"]),
    ]);

    return {
      pending: Number(pending),
      retry: Number(retry),
      dead: Number(dead),
      deadBytes: Number(deadBytes ?? 0),
      inFlight: Number(inFlight),
      oldestEnqueuedAt:
        typeof head === "string" ? tryit(decodeEntry)(head)[1]?.enqueuedAt : undefined,
    };
  }
}
