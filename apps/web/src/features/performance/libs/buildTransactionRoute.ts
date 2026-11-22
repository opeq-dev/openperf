import { z } from "zod";

import {
  performanceDomainsOptions,
  performanceQueriesOptions,
  performanceTransactionOptions,
} from "@/libs/api";
import { entitySearchSchema } from "@/libs/page-query";

import { type TransactionPlatform } from "../constants";
import { buildDetailRoute } from "./buildDetailRoute";
import { toTransactionCallsQuery } from "./toTransactionCallsQuery";
import { toTransactionQuery } from "./toTransactionQuery";

export const buildTransactionRoute = (platform: TransactionPlatform) => {
  return buildDetailRoute({
    schema: entitySearchSchema.extend({
      name: z.string().catch(""),
      op: z.string().optional().catch(undefined),
    }),
    load: async (queryClient, scope) => {
      const detail = await queryClient.query(
        performanceTransactionOptions({ query: toTransactionQuery({ ...scope, platform }) }),
      );

      if (detail.platform === "server") {
        const query = toTransactionCallsQuery({ detail, scope });

        await Promise.all([
          queryClient.query(performanceQueriesOptions({ query })).catch(() => undefined),
          queryClient.query(performanceDomainsOptions({ query })).catch(() => undefined),
        ]);
      }
    },
  });
};
