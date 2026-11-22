import type { BrowserContext } from "playwright";
import { z } from "zod";

import { INGEST_URL } from "../../testing/constants";

const exportSchema = z.object({
  resourceSpans: z.array(
    z.object({
      scopeSpans: z.array(
        z.object({ spans: z.array(z.object({ name: z.string(), traceId: z.string() })) }),
      ),
    }),
  ),
});

export const collectExportedSpans = async (context: BrowserContext) => {
  const spans: { name: string; traceId: string }[] = [];

  await context.route(`${INGEST_URL}/v1/traces`, async (route) => {
    try {
      const body = route.request().postDataBuffer();

      if (body) {
        spans.push(
          ...exportSchema
            .parse(JSON.parse(new TextDecoder().decode(Bun.gunzipSync(new Uint8Array(body)))))
            .resourceSpans.flatMap((resource) => resource.scopeSpans)
            .flatMap((scope) => scope.spans)
            .map(({ name, traceId }) => ({ name, traceId })),
        );
      }
    } finally {
      await route.continue();
    }
  });

  return spans;
};
