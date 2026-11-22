import { ATTR_URL_PATH, OPENPERF_ATTR } from "@openperf/shared/attributes";

import type { BrowserClient } from "../client";
import type { BrowserSpan } from "../spans";
import { toEpochMs } from "../time";

export const startPageload = (client: BrowserClient): BrowserSpan => {
  const transaction = client.startTransaction({
    attributes: { [ATTR_URL_PATH]: location.pathname, [OPENPERF_ATTR.op]: "pageload" },
    name: location.pathname,
    startTimeMs: toEpochMs(0),
  });
  const done = transaction.startActivity();

  if (document.readyState === "complete") {
    const [entry] = performance.getEntriesByType("navigation");
    done(entry?.loadEventEnd ? toEpochMs(entry.loadEventEnd) : undefined);
  } else {
    addEventListener("load", () => done(), { once: true });
  }

  return transaction.span;
};
