import { ATTR_URL_PATH, OPENPERF_ATTR } from "@openperf/shared/attributes";

import type { BrowserClient } from "../client";
import type { HistoryObserver } from "../history";
import { getNowMs } from "../time";

export interface TrackNavigationsParams {
  client: BrowserClient;
  history: HistoryObserver;
}

export const trackNavigations = ({ client, history }: TrackNavigationsParams): void => {
  let lastInteractionMs = 0;

  (["click", "keydown", "pointerdown", "submit"] as const).forEach((type) => {
    document.addEventListener(
      type,
      () => {
        lastInteractionMs = getNowMs();
      },
      { capture: true },
    );
  });

  history.subscribe(({ kind, to }) => {
    const startMs = client.getTransactionStartMs();
    const isRedirect =
      kind === "replace" ||
      (kind === "push" && startMs !== undefined && lastInteractionMs <= startMs);

    if (!isRedirect || !client.moveTransaction(to)) {
      client.startTransaction({
        attributes: { [ATTR_URL_PATH]: to, [OPENPERF_ATTR.op]: "navigation" },
        name: to,
        startTimeMs: getNowMs(),
      });
    }
  });
};
