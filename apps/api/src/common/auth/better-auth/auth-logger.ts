import { logger } from "@openperf/server/logging";
import type { BetterAuthOptions } from "better-auth";

type AuthLogLevel = Parameters<NonNullable<NonNullable<BetterAuthOptions["logger"]>["log"]>>[0];

const log = logger.child({ module: "auth" });

export const authLogger = {
  level: "debug",
  log: (...[level, message, ...args]: [AuthLogLevel, unknown, ...unknown[]]) => {
    const err = [message, ...args].find((value) => value instanceof Error);
    const details = args.filter((value) => value !== err);

    log[level](
      { err, ...(details.length > 0 ? { details } : {}) },
      typeof message === "string" ? message : err?.message,
    );
  },
} satisfies NonNullable<BetterAuthOptions["logger"]>;
