import { setTimeout } from "node:timers/promises";

import { flush } from "../../../../node";
import { getBun } from "../../runtime";

const bun = getBun();

const unhandled = bun.serve({
  port: 0,
  routes: {
    "/unhandled": () => {
      throw new Error("no error handler");
    },
    "/events/broken": () =>
      new Response(
        new ReadableStream({
          start(controller) {
            controller.enqueue(new TextEncoder().encode("data: 1\n\n"));
          },
          async pull(controller) {
            await setTimeout(20);
            controller.error(new Error("stream broke"));
          },
        }),
        { headers: { "content-type": "text/event-stream" } },
      ),
  },
});

const throwing = bun.serve({
  port: 0,
  error: () => {
    throw new Error("error handler broke");
  },
  routes: {
    "/refunds": () => {
      throw new Error("route failed");
    },
  },
});

const rejecting = bun.serve({
  port: 0,
  error: () => Promise.reject(new Error("error handler rejected")),
  routes: {
    "/credits": () => {
      throw new Error("route failed");
    },
  },
});

await Promise.all(
  [
    new URL("/unhandled", unhandled.url),
    new URL("/events/broken", unhandled.url),
    new URL("/refunds", throwing.url),
    new URL("/credits", rejecting.url),
  ].map((url) =>
    fetch(url)
      .then((response) => response.text())
      .catch(() => undefined),
  ),
);

await Promise.all([unhandled, throwing, rejecting].map((server) => server.stop(true)));
await flush();
