import { captureException, flush } from "@openperf/sdk/node";

Bun.serve({
  port: 3000,
  routes: {
    "/health": new Response(null, { status: 204 }),
    "/ok": () => Response.json({ ok: true }),
    "/users/:id": (request) => Response.json({ id: request.params.id }),
    "/error/:id": (request) => {
      captureException(new Error(`bun captured ${request.params.id}`));
      return new Response(null, { status: 204 });
    },
    "/throw/:id": (request) => {
      throw new Error(`bun thrown ${request.params.id}`);
    },
    "/flush": {
      POST: async () => {
        await flush();
        return new Response(null, { status: 204 });
      },
    },
  },
});
