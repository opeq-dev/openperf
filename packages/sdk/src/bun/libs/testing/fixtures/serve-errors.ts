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

await Promise.all(
  [new URL("/unhandled", unhandled.url), new URL("/events/broken", unhandled.url)].map((url) =>
    fetch(url)
      .then((response) => response.text())
      .catch(() => undefined),
  ),
);

await unhandled.stop(true);
await flush();
