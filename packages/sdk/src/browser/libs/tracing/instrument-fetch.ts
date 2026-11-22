import { wrapProperty } from "../../../core";
import type { TracePropagationTarget } from "../../types";
import type { BrowserClient } from "../client";
import { parseHttpUrl } from "./parse-http-url";
import { shouldPropagateTrace } from "./should-propagate-trace";
import { startRequest } from "./start-request";

export interface InstrumentFetchParams {
  client: BrowserClient;
  tracePropagationTargets: readonly TracePropagationTarget[] | undefined;
}

export const instrumentFetch = ({
  client,
  tracePropagationTargets,
}: InstrumentFetchParams): void => {
  wrapProperty({
    name: "fetch",
    target: globalThis,
    wrapper: (original) => {
      return Object.assign(async (input: RequestInfo | URL, init?: RequestInit) => {
        const request = input instanceof Request ? input : undefined;
        const url = parseHttpUrl(request?.url ?? input);

        if (!url) {
          return await original(input, init);
        }

        const traced = startRequest({
          category: "fetch",
          client,
          method: (init?.method ?? request?.method ?? "GET").toUpperCase(),
          url,
        });
        const headers = shouldPropagateTrace({ targets: tracePropagationTargets, url })
          ? new Headers(init?.headers ?? request?.headers)
          : undefined;
        headers?.set("traceparent", traced.traceparent);

        try {
          const response = await original(input, headers ? { ...init, headers } : init);
          traced.finish({ status: response.status });
          return response;
        } catch (error) {
          traced.finish(
            error instanceof Error && error.name === "AbortError"
              ? { aborted: true }
              : { errorType: error instanceof Error ? error.name : "Error" },
          );
          throw error;
        }
      }, original);
    },
  });
};
