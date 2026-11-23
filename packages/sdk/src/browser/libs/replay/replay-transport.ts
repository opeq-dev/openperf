import type { FetchLike } from "../../types";
import type { KeepaliveBudget, SendPause } from "../transport";
import { compressEvents } from "./compress-events";
import type { ReplaySendResult, SendReplayParams } from "./types";

export interface ReplayTransportParams {
  fetch: FetchLike;
  keepaliveBudget: KeepaliveBudget;
  pause: SendPause;
  token: string;
  url: string;
}

export class ReplayTransport {
  constructor(private readonly params: ReplayTransportParams) {}

  async send({ events, header, keepalive }: SendReplayParams): Promise<ReplaySendResult> {
    if (this.params.pause.isActive()) {
      return "rejected";
    }

    const body = new Blob([
      `${JSON.stringify(header)}\n`,
      await compressEvents({ events, sync: keepalive }),
    ]);
    const reserved = keepalive && this.params.keepaliveBudget.reserve(body.size);

    const response = await this.params
      .fetch(this.params.url, {
        body,
        headers: {
          authorization: `Bearer ${this.params.token}`,
          "content-type": "application/octet-stream",
        },
        keepalive: reserved,
        method: "POST",
      })
      .catch(() => null)
      .finally(() => {
        if (reserved) {
          this.params.keepaliveBudget.release(body.size);
        }
      });

    if (response?.status === 429) {
      this.params.pause.start(response.headers.get("retry-after"));
    }

    if (!response || response.status >= 500) {
      return "failed";
    }

    return response.ok ? "sent" : "rejected";
  }
}
