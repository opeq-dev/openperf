export interface CacheStore {
  delete: (key: string) => Promise<void>;
  disconnect: () => void;
  get: (key: string) => Promise<Uint8Array | undefined>;
  getMany: (keys: readonly string[]) => Promise<(string | undefined)[] | undefined>;
  set: (params: StoreSetParams) => Promise<void>;
  setMany: (params: StoreSetManyParams) => Promise<void>;
}

export interface RedisStoreClient {
  close: () => void;
  connect: () => Promise<void>;
  del: (key: string) => Promise<number>;
  getBuffer: (key: string) => Promise<null | Uint8Array>;
  mget: (...keys: string[]) => Promise<(null | string)[]>;
  set: (key: string, value: string | Uint8Array, px: "PX", ms: number) => Promise<unknown>;
}

interface StoreSetManyParams {
  keys: readonly string[];
  ttlMs: number;
  value: string;
}

interface StoreSetParams {
  key: string;
  ttlMs: number;
  value: Uint8Array;
}
