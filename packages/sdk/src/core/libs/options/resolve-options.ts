import type { Env, InitOptions, ResolvedOptions } from "../../types";
import { parseDsn } from "./parse-dsn";

export interface ResolveOptionsParams {
  env: Env;
  options: InitOptions;
}

export const resolveOptions = ({ env, options }: ResolveOptionsParams): null | ResolvedOptions => {
  const dsn = options.dsn ?? env.OPENPERF_DSN;

  if (!dsn) {
    return null;
  }

  const tracesSampleRate = options.tracesSampleRate ?? 1;

  if (!(tracesSampleRate >= 0 && tracesSampleRate <= 1)) {
    throw new RangeError("Invalid OpenPerf tracesSampleRate: expected a number from 0 to 1");
  }

  return {
    ...parseDsn(dsn),
    environment: options.environment ?? env.OPENPERF_ENVIRONMENT,
    release: options.release ?? env.OPENPERF_RELEASE,
    serviceName: options.serviceName,
    tracesSampleRate,
  };
};
