import type { RedisClient } from "bun";
import { z } from "zod";

const DEFAULT_MAX_KEYS = 50_000;

const SYNC_BATCH_SIZE = 256;

const batchRateLimitScript = `
local window = ARGV[1]
local out = {}
for i = 1, #KEYS do
  local count = redis.call('INCRBY', KEYS[i], ARGV[i + 1])
  local ttl = redis.call('PTTL', KEYS[i])
  if ttl < 0 then
    redis.call('PEXPIRE', KEYS[i], window)
    ttl = tonumber(window)
  end
  out[i * 2 - 1] = count
  out[i * 2] = ttl
end
return out
`;

const batchReplySchema = z.array(z.number());

interface BufferedRateLimiterParams {
  limit: number;
  maxKeys?: number;
  now?: () => number;
  prefix: string;
  redis: Pick<RedisClient, "send">;
  syncMs?: number;
  windowMs: number;
}

interface Counter {
  resetAt: number;
  sending: number;
  shared: number;
  unsent: number;
}

export class BufferedRateLimiter {
  private readonly counters = new Map<string, Counter>();
  private readonly maxKeys: number;
  private readonly now: () => number;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly params: BufferedRateLimiterParams) {
    this.now = params.now ?? (() => Date.now());
    this.maxKeys = params.maxKeys ?? DEFAULT_MAX_KEYS;
  }

  private evict(now: number) {
    for (const [key, counter] of this.counters) {
      if (now >= counter.resetAt && counter.unsent === 0 && counter.sending === 0) {
        this.counters.delete(key);
      }
    }

    while (this.counters.size >= this.maxKeys) {
      const oldest = this.counters.keys().next().value;

      if (oldest === undefined) {
        break;
      }

      this.counters.delete(oldest);
    }
  }

  private async syncChunk(chunk: [string, Counter][]) {
    chunk.forEach(([, counter]) => {
      counter.sending = counter.unsent;
      counter.unsent = 0;
    });

    try {
      const reply = batchReplySchema.parse(
        await this.params.redis.send("EVAL", [
          batchRateLimitScript,
          String(chunk.length),
          ...chunk.map(([key]) => `${this.params.prefix}:${key}`),
          String(this.params.windowMs),
          ...chunk.map(([, counter]) => String(counter.sending)),
        ]),
      );
      const now = this.now();

      chunk.forEach(([, counter], index) => {
        counter.shared = reply[index * 2] ?? counter.shared + counter.sending;
        counter.resetAt = now + (reply[index * 2 + 1] ?? this.params.windowMs);
      });
    } catch {
      chunk.forEach(([, counter]) => {
        counter.shared += counter.sending;
      });
    } finally {
      chunk.forEach(([, counter]) => {
        counter.sending = 0;
      });
    }
  }

  private async sync() {
    this.timer = undefined;

    const now = this.now();
    const ready: [string, Counter][] = [];

    for (const entry of this.counters) {
      const [key, counter] = entry;

      if (counter.unsent === 0 || counter.sending > 0) {
        if (now >= counter.resetAt && counter.sending === 0) {
          this.counters.delete(key);
        }
      } else {
        ready.push(entry);
      }
    }

    const chunks: [string, Counter][][] = [];

    for (let offset = 0; offset < ready.length; offset += SYNC_BATCH_SIZE) {
      chunks.push(ready.slice(offset, offset + SYNC_BATCH_SIZE));
    }

    await Promise.all(chunks.map((chunk) => this.syncChunk(chunk)));

    if (this.counters.size > 0) {
      this.schedule();
    }
  }

  private schedule() {
    this.timer ??= setTimeout(() => void this.sync(), this.params.syncMs ?? 200);
    this.timer.unref();
  }

  consume(key: string, amount = 1): null | number {
    if (this.params.limit === 0) {
      return null;
    }

    const now = this.now();
    const known = this.counters.get(key);

    if (amount === 0) {
      if (!known || now >= known.resetAt) {
        return null;
      }

      return known.shared + known.sending + known.unsent >= this.params.limit
        ? known.resetAt - now
        : null;
    }

    if (!known && this.counters.size >= this.maxKeys) {
      this.evict(now);
    }

    const counter =
      known && now < known.resetAt
        ? known
        : { shared: 0, sending: 0, unsent: 0, resetAt: now + this.params.windowMs };

    counter.unsent += amount;
    this.counters.set(key, counter);
    this.schedule();

    return counter.shared + counter.sending + counter.unsent > this.params.limit
      ? counter.resetAt - now
      : null;
  }
}
