import { logger } from "../logging";
import { checkAvailability } from "./check-availability";
import { checkClickhouseAvailability } from "./check-clickhouse-availability";
import { checkPostgresAvailability } from "./check-postgres-availability";
import { checkRedisAvailability } from "./check-redis-availability";
import type { HealthChecks, HealthServer, Healthz } from "./types";

const log = logger.child({ module: "healthz" });

interface CreateHealthzParams {
  cacheMs?: number;
  checks: Partial<HealthChecks>;
  details?: Record<string, () => Promise<unknown>>;
  isRunning?: () => boolean;
  isTrusted?: (request: Request, server: HealthServer) => boolean;
  required?: readonly (keyof HealthChecks)[];
  version?: string;
}

interface Report {
  code: number;
  facts: Record<string, unknown>;
  status: "failing" | "ok" | "starting";
}

export const createHealthz = ({
  version = Bun.env.OPENPERF_VERSION,
  ...params
}: CreateHealthzParams): Healthz => {
  let cached: Report | undefined;
  let expiresAt = 0;
  let pending: Promise<Report> | undefined;

  const check = async (): Promise<Report> => {
    const details: Record<string, unknown> = {};

    const [clickhouse, postgres, redis] = await Promise.all([
      params.checks.clickhouse && checkClickhouseAvailability(params.checks.clickhouse),
      params.checks.postgres && checkPostgresAvailability(params.checks.postgres),
      params.checks.redis && checkRedisAvailability(params.checks.redis),
      ...Object.entries(params.details ?? {}).map(([key, read]) => {
        details[key] = null;

        return checkAvailability({
          check: () =>
            read().then((value) => {
              details[key] = value;
            }),
        });
      }),
    ]);

    const available = { clickhouse, postgres, redis };
    const running = params.isRunning?.();

    const required =
      params.required ??
      (["clickhouse", "postgres", "redis"] as const).filter((name) => params.checks[name]);

    const ready = required.every((name) => available[name] === true) && running !== false;

    return {
      code: ready ? 200 : 503,
      status: ready ? "ok" : "starting",
      facts: {
        version,
        clickhouse,
        postgres,
        redis,
        running,
        ...details,
      },
    };
  };

  const refresh = () => {
    pending ??= check()
      .catch((error: unknown): Report => {
        log.error({ err: error }, "Health check failed");
        return { code: 503, status: "failing", facts: {} };
      })
      .then((report) => {
        cached = report;
        expiresAt = Date.now() + (params.cacheMs ?? 0);
        return report;
      })
      .finally(() => {
        pending = undefined;
      });

    return pending;
  };

  return async (request, server) => {
    const report = cached && Date.now() < expiresAt ? cached : await refresh();

    return Response.json(
      !params.isTrusted || params.isTrusted(request, server)
        ? { status: report.status, ...report.facts }
        : { status: report.status },
      { status: report.code },
    );
  };
};
