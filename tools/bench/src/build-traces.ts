import { Writer } from "protobufjs";

import { ROUTES } from "./constants";
import { encodeAttribute } from "./encode-attribute";
import { encodeEnvelope } from "./encode-envelope";
import type { BuildPayloadParams } from "./types";
import { writeNanos } from "./write-nanos";

export const buildTraces = ({ batch, seed, baseNanos }: BuildPayloadParams) => {
  const traceId = crypto.getRandomValues(new Uint8Array(16));
  const rootId = crypto.getRandomValues(new Uint8Array(8));
  const route = ROUTES[seed % ROUTES.length] ?? ROUTES[0];

  return encodeEnvelope(
    Array.from({ length: batch }, (_, index) => {
      const start = baseNanos + BigInt(seed) * 1000n + BigInt(index);
      const span = Writer.create().uint32(10).bytes(traceId);

      span.uint32(18).bytes(index === 0 ? rootId : crypto.getRandomValues(new Uint8Array(8)));

      if (index > 0) {
        span.uint32(34).bytes(rootId);
      }

      span.uint32(42).string(index === 0 ? `GET ${route}` : `SELECT items ${index}`);
      span.uint32(48).uint32(index === 0 ? 2 : 3);
      writeNanos({ writer: span, tag: 57, nanos: start });
      writeNanos({ writer: span, tag: 65, nanos: start + 10_000_000n });

      (index === 0
        ? [
            ["bench.seed", String(seed)],
            ["http.request.method", "GET"],
            ["http.route", route],
            ["http.response.status_code", "200"],
            ["url.full", `https://shop.example.com/api/v1/items/${seed}?utm=${index}`],
            ["user_agent.original", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/142.0"],
            ["server.address", "shop.example.com"],
          ]
        : [
            ["bench.seed", String(seed)],
            ["db.system.name", "postgresql"],
            ["db.namespace", "shop"],
            ["db.operation.name", "SELECT"],
            [
              "db.query.text",
              `SELECT id, name, price FROM items WHERE id = ${index} AND tenant = ${seed}`,
            ],
            ["server.address", "pg-primary.shop.svc"],
            ["server.port", "5432"],
          ]
      ).forEach(([key = "", value = ""]) => span.uint32(74).bytes(encodeAttribute(key, value)));

      return span.finish();
    }),
  );
};
