import type { DemoService } from "@openperf/server/ingest";
import {
  ATTR_RPC_METHOD,
  ATTR_RPC_SYSTEM_NAME,
  ATTR_SERVER_ADDRESS,
} from "@openperf/shared/attributes";

import { createDbChildren } from "./create-db-children";
import { createSpanDraft } from "./create-span-draft";
import { generateRandomHex } from "./generate-random-hex";
import type { RpcTemplate } from "./server-routes";
import type { ChildSpec, SeedResource, SpanCommon } from "./types";

interface BuildRpcSpecParams {
  common: SpanCommon;
  resourceFor: (service: DemoService) => SeedResource;
  rpc: RpcTemplate;
}

export const buildRpcSpec = ({ common, resourceFor, rpc }: BuildRpcSpecParams): ChildSpec => {
  const attributes = {
    [ATTR_RPC_SYSTEM_NAME]: "grpc",
    "rpc.service": rpc.service,
    [ATTR_RPC_METHOD]: rpc.method,
  };

  return {
    role: "rpc",
    share: 0.25,
    span: {
      name: `${rpc.service}/${rpc.method}`,
      kind: "client",
      attributes: { ...attributes, [ATTR_SERVER_ADDRESS]: rpc.host },
    },
    downstream: (client) => {
      const serverCommon = { ...common, resource: resourceFor(rpc.target) };
      const startMs = Math.min(client.startMs + 1, client.endMs);
      const server = createSpanDraft({
        common: serverCommon,
        span: {
          spanId: generateRandomHex(16),
          parentSpanId: client.spanId,
          name: `${rpc.service}/${rpc.method}`,
          kind: "server",
          startMs,
          endMs: Math.max(startMs, client.endMs - 1),
          status: client.status,
          statusMessage: client.statusMessage,
          attributes,
        },
      });

      return [
        server,
        ...createDbChildren({
          common: serverCommon,
          parent: server,
          names: rpc.db,
          system: "postgresql",
        }),
      ];
    },
  };
};
