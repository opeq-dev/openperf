import { wrapProperty } from "../../../core";
import type { TracePropagationTarget } from "../../types";
import type { BrowserClient } from "../client";
import { XHR_END_EVENTS, XHR_FAILURE_OUTCOMES } from "./constants";
import { parseHttpUrl } from "./parse-http-url";
import { shouldPropagateTrace } from "./should-propagate-trace";
import { startRequest } from "./start-request";

export interface InstrumentXhrParams {
  client: BrowserClient;
  tracePropagationTargets: readonly TracePropagationTarget[] | undefined;
}

export const instrumentXhr = ({ client, tracePropagationTargets }: InstrumentXhrParams): void => {
  const opened = new WeakMap<XMLHttpRequest, { method: string; url: URL } | undefined>();

  wrapProperty({
    name: "open",
    target: XMLHttpRequest.prototype,
    wrapper: (original) => {
      return function open(this: XMLHttpRequest, ...args: [unknown, unknown, ...unknown[]]) {
        Reflect.apply(original, this, args);
        const url = parseHttpUrl(args[1]);
        opened.set(this, url && { method: String(args[0]).toUpperCase(), url });
      };
    },
  });
  wrapProperty({
    name: "send",
    target: XMLHttpRequest.prototype,
    wrapper: (original) => {
      return function send(this: XMLHttpRequest, ...args: Parameters<XMLHttpRequest["send"]>) {
        const request = opened.get(this);

        if (request) {
          const traced = startRequest({ category: "xhr", client, ...request });
          const finish = (event: Event) => {
            XHR_END_EVENTS.forEach((type) => this.removeEventListener(type, finish));
            traced.finish(XHR_FAILURE_OUTCOMES.get(event.type) ?? { status: this.status });
          };

          if (shouldPropagateTrace({ targets: tracePropagationTargets, url: request.url })) {
            this.setRequestHeader("traceparent", traced.traceparent);
          }

          XHR_END_EVENTS.forEach((type) => this.addEventListener(type, finish));
        }

        original.apply(this, args);
      };
    },
  });
};
