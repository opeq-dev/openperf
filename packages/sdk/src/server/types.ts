import type { Instrumentation } from "@opentelemetry/instrumentation";

import type { InitOptions } from "../core";

export interface ServerInitOptions extends InitOptions {
  /**
   * Whether to send pino, winston and bunyan logs.
   *
   * @default true
   */
  captureLogs?: boolean;
  /** More OpenTelemetry instrumentations to register next to the built-in ones. */
  instrumentations?: Instrumentation[];
}
