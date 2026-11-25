import { Writer } from "protobufjs";

import { ROUTES } from "./constants";
import { encodeAttribute } from "./encode-attribute";
import { encodeEnvelope } from "./encode-envelope";
import type { BuildPayloadParams } from "./types";
import { writeNanos } from "./write-nanos";

export const buildLogs = ({ batch, seed, baseNanos }: BuildPayloadParams) => {
  const traceId = crypto.getRandomValues(new Uint8Array(16));

  return encodeEnvelope(
    Array.from({ length: batch }, (_, index) => {
      const nanos = baseNanos + BigInt(seed) * 1000n + BigInt(index);
      const route = ROUTES[index % ROUTES.length] ?? ROUTES[0];
      const record = Writer.create();

      writeNanos({ writer: record, tag: 9, nanos });
      record.uint32(16).uint32(9).uint32(26).string("INFO");
      record.uint32(42).bytes(
        Writer.create()
          .uint32(10)
          .string(
            `request completed method=GET route=${route} status=200 duration_ms=${(seed * 7 + index) % 900} user=${seed}-${index}`,
          )
          .finish(),
      );

      [
        ["bench.seed", String(seed)],
        ["http.request.method", "GET"],
        ["http.route", route],
        ["http.response.status_code", "200"],
        ["url.full", `https://shop.example.com/api/v1/items/${index}?utm=${seed}`],
        ["user.id", `user-${(seed + index) % 5000}`],
        ["client.address", "10.4.12.77"],
        ["code.function.name", "handleRequest"],
        ["code.file.path", "/app/src/routes/items.ts"],
        ["thread.name", "main"],
      ].forEach(([key = "", value = ""]) => record.uint32(50).bytes(encodeAttribute(key, value)));

      record
        .uint32(74)
        .bytes(traceId)
        .uint32(82)
        .bytes(crypto.getRandomValues(new Uint8Array(8)));
      writeNanos({ writer: record, tag: 89, nanos });

      return record.finish();
    }),
  );
};
