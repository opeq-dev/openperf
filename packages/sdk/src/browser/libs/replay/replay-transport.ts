import type { FetchLike } from "../../types";
import type { KeepaliveBudget, SendPause } from "../transport";
import { compressEvents } from "./compress-events";
import { REPLAY_STOP_STATUSES } from "./constants";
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
      return { retryAfterMs: this.params.pause.getRemainingMs(), status: "failed" };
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
      return { retryAfterMs: this.params.pause.getRemainingMs(), status: "failed" };
    }

    if (response?.ok) {
      return { status: "sent" };
    }

    if (response && REPLAY_STOP_STATUSES.has(response.status)) {
      return { status: "rejected" };
    }

    return { status: "failed" };
  }
}
