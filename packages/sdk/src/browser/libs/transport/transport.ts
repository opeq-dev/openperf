import { gzipSync } from "fflate";

import type { FetchLike } from "../../types";
import { FLUSH_INTERVAL_MS, MAX_BATCH_SIZE } from "./constants";
import type { KeepaliveBudget } from "./keepalive-budget";
import type { SendPause } from "./send-pause";

export interface TransportParams<Item> {
  encode: (items: Item[]) => string;
  fetch: FetchLike;
  keepaliveBudget: KeepaliveBudget;
  pause: SendPause;
  token: string;
  url: string;
}

export class Transport<Item> {
  private items: Item[] = [];
  private readonly pending = new Set<Promise<void>>();
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly params: TransportParams<Item>) {}

  private async send(body: Blob): Promise<void> {
    const keepalive = this.params.keepaliveBudget.reserve(body.size);

    const response = await this.params
      .fetch(this.params.url, {
        body,
        headers: {
          authorization: `Bearer ${this.params.token}`,
          "content-encoding": "gzip",
          "content-type": "application/json",
        },
        keepalive,
        method: "POST",
      })
      .catch(() => null)
      .finally(() => {
        if (keepalive) {
          this.params.keepaliveBudget.release(body.size);
        }
      });

    if (response?.status === 429) {
      this.params.pause.start(response.headers.get("retry-after"));
    }
  }

  private sendQueued(): void {
    clearTimeout(this.timer);
    this.timer = undefined;

    const items = this.items;
    this.items = [];

    if (this.params.pause.isActive()) {
      return;
    }

    Array.from({ length: Math.ceil(items.length / MAX_BATCH_SIZE) }, (_, index) => {
      return items.slice(index * MAX_BATCH_SIZE, (index + 1) * MAX_BATCH_SIZE);
    }).forEach((chunk) => {
      this.track(new Blob([gzipSync(new TextEncoder().encode(this.params.encode(chunk)))]));
    });
  }

  private track(body: Blob): void {
    const sending = this.send(body).finally(() => this.pending.delete(sending));
    this.pending.add(sending);
  }

  add(item: Item): void {
    this.items.push(item);

    if (this.items.length >= MAX_BATCH_SIZE) {
      this.sendQueued();
      return;
    }

    this.timer ??= setTimeout(() => this.sendQueued(), FLUSH_INTERVAL_MS);
  }

  async flush(): Promise<void> {
    this.sendQueued();
    await Promise.allSettled(this.pending);
  }
}
