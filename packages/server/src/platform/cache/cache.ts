import { LRUCache } from "lru-cache";
import type { z } from "zod";

import { MAX_VALUE_BYTES, VERSION_TTL_MS } from "./constants";
import { freezeDeep } from "./freeze-deep";
import { decodeEntry, encodeEntry } from "./libs/entry";
import type { CacheStore } from "./types";

interface CacheParams {
  l1?: { maxBytes: number; ttlMs?: number | undefined } | undefined;
  namespace: string;
  store: CacheStore;
}

interface KeepParams {
  key: string;
  size: number;
  ttlMs: number;
  value: unknown;
}

interface RememberParams<T> {
  key: string;
  load: () => Promise<T>;
  missingTtlMs?: number;
  schema: z.ZodType<T>;
  ttlMs: number;
}

export class Cache {
  private readonly memory: LRUCache<string, { value: unknown }> | undefined;
  private readonly pending = new Map<string, Promise<unknown>>();

  constructor(private readonly params: CacheParams) {
    this.memory = params.l1 && new LRUCache({ maxSize: params.l1.maxBytes });
  }

  private toStoreKey(key: string) {
    return `${this.params.namespace}:${key}`;
  }

  private keep({ key, value, size, ttlMs }: KeepParams) {
    const ttl = Math.ceil(Math.min(ttlMs, this.params.l1?.ttlMs ?? ttlMs));

    if (ttl > 0) {
      this.memory?.set(key, { value: freezeDeep(value) }, { size, ttl });
    }
  }

  private async read<T>({ key, load, schema, ttlMs, missingTtlMs }: RememberParams<T>) {
    const kept = this.memory?.get(key);
    const remembered = kept && schema.safeParse(kept.value);

    if (remembered?.success) {
      return remembered.data;
    }

    const stored = await this.params.store.get(this.toStoreKey(key));
    const entry = stored && (await decodeEntry(stored));
    const cached = entry && schema.safeParse(entry.value);

    if (entry && cached?.success) {
      this.keep({ key, value: cached.data, size: entry.size, ttlMs: entry.expiresAt - Date.now() });
      return cached.data;
    }

    const loaded = schema.parse(await load());
    const ttl = loaded === null ? (missingTtlMs ?? ttlMs) : ttlMs;
    const { bytes, size } = await encodeEntry({ value: loaded, expiresAt: Date.now() + ttl });

    if (bytes.byteLength <= MAX_VALUE_BYTES) {
      void this.params.store.set({ key: this.toStoreKey(key), value: bytes, ttlMs: ttl });
    }

    this.keep({ key, value: loaded, size, ttlMs: ttl });

    return loaded;
  }

  async remember<T>(params: RememberParams<T>): Promise<T> {
    const pending = this.pending.get(params.key);

    if (pending) {
      return params.schema.parse(await pending);
    }

    const read = this.read(params).finally(() => this.pending.delete(params.key));

    this.pending.set(params.key, read);

    return read;
  }

  async readVersions(keys: readonly string[]): Promise<string[] | undefined> {
    const versions = await this.params.store.getMany(keys.map((key) => this.toStoreKey(key)));
    return versions?.map((version) => version ?? "");
  }

  async bumpVersions(keys: readonly string[]) {
    await this.params.store.setMany({
      keys: keys.map((key) => this.toStoreKey(key)),
      value: Bun.randomUUIDv7(),
      ttlMs: VERSION_TTL_MS,
    });
  }

  async delete(key: string) {
    this.memory?.delete(key);
    await this.params.store.delete(this.toStoreKey(key));
  }

  disconnect() {
    this.params.store.disconnect();
  }
}
