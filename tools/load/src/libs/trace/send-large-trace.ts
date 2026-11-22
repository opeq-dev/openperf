import { TRACE_SPAN_LIMIT } from "@openperf/server/traces";

import type { LoadTarget } from "../../types";
import { waitForStored } from "../clickhouse";
import { buildLargeTrace } from "./build-large-trace";

export const sendLargeTrace = async (target: LoadTarget) => {
  const runId = crypto.randomUUID();

  const responses = await Promise.all(
    buildLargeTrace({ endMs: Date.now(), runId, spanCount: TRACE_SPAN_LIMIT }).map((document) =>
      fetch(`${target.ingestUrl}/v1/traces`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${target.projectKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(document),
      }),
    ),
  );
  const rejected = responses.find((response) => !response.ok);

  if (rejected) {
    throw new Error(`api-ingest answered ${rejected.status} to the large trace`);
  }

  const { drainMs } = await waitForStored({
    accepted: { spans: TRACE_SPAN_LIMIT, logs: 0, errors: 0 },
    clickhouse: target.clickhouse,
    runId,
  });

  if (drainMs === null) {
    throw new Error("The large trace was not stored in time");
  }
};
