import { createServer } from "node:http";
import { gunzipSync } from "node:zlib";

import {
  decodeOtlpBody,
  DEFAULT_OTLP_LIMITS,
  normalizeLogs,
  normalizeTraces,
} from "@openperf/server/otlp";

import { flush } from "../../../core";
import { listenLocally } from "./listen-locally";
import type { OtlpReceiver, ReceivedRequest } from "./types";

export const startOtlpReceiver = async (): Promise<OtlpReceiver> => {
  const received: ReceivedRequest[] = [];
  const server = createServer((request, response) => {
    const chunks: Buffer[] = [];
    request.on("data", (chunk: Buffer) => chunks.push(chunk));
    request.on("end", () => {
      if (request.method === "POST") {
        received.push({
          body: gunzipSync(Buffer.concat(chunks)),
          headers: request.headers,
          path: request.url ?? "",
        });
      }

      response.writeHead(200, { "content-type": "application/x-protobuf" }).end();
    });
  });
  const url = await listenLocally(server);

  const decode = <Signal extends "logs" | "traces">(signal: Signal) => {
    return received
      .filter((request) => request.path === `/ingest/v1/${signal}`)
      .map((request) => {
        return decodeOtlpBody({
          body: request.body,
          contentType: "application/x-protobuf",
          limits: DEFAULT_OTLP_LIMITS,
          signal,
        });
      });
  };

  const readExport = async () => {
    await flush();
    const traces = decode("traces").map((body) => normalizeTraces(body));
    const logs = decode("logs").map((body) => normalizeLogs(body));

    return {
      headers: received.map((request) => request.headers),
      logErrors: logs.flatMap((batch) => batch.errors),
      spanErrors: traces.flatMap((batch) => batch.errors),
      spans: traces.flatMap((batch) => batch.spans),
    };
  };

  return {
    close: () => server.close(),
    dsn: `http://opf_test@${url.host}/ingest`,
    findSpan: async (urlPath) => {
      const { spans } = await readExport();
      return spans.find((span) => span.urlPath === urlPath);
    },
    readExport,
  };
};
