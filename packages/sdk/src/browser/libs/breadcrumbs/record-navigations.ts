import type { BrowserClient } from "../client";
import type { HistoryObserver } from "../history";

export interface RecordNavigationsParams {
  client: BrowserClient;
  history: HistoryObserver;
}

export const recordNavigations = ({ client, history }: RecordNavigationsParams): void => {
  history.subscribe(({ from, to }) => {
    client.addBreadcrumb({
      category: "navigation",
      data: { from, to },
    });
  });
};
