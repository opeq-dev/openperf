import { dirname } from "node:path";

import {
  BUN_RESOURCE_DETECTORS,
  BunFetchInstrumentation,
  BunServeInstrumentation,
  getBun,
  registerRejectionHandler as registerBunRejectionHandler,
} from "../bun";
import {
  getDeclaredModules,
  getInstrumentedModules,
  getNodeInstrumentations,
  getProcessEnv,
  initServer,
  type ServerInitOptions,
  WARM_UP_MODULES,
  warmUpModules,
} from "../server";
import { registerModuleHooks } from "./libs/hooks";
import { registerRejectionHandler } from "./libs/process";

/**
 * Starts OpenPerf on Node.js or Bun: OpenTelemetry tracing, logs and error reporting, including
 * `Bun.serve` and `fetch` on Bun. Call it once before the app, in a file loaded with `--import` or
 * `--require` on Node.js or with `--preload` on Bun. Does nothing without a DSN, when
 * `OTEL_SDK_DISABLED` is `true`, or when another SDK already set up OpenTelemetry.
 *
 * @throws {TypeError} When the DSN is invalid.
 * @throws {RangeError} When `tracesSampleRate` is outside `0`–`1`.
 */
export const init = (options: ServerInitOptions = {}): void => {
  const bun = Reflect.has(globalThis, "Bun");
  const instrumentations = initServer({
    env: getProcessEnv(),
    instrumentations: () => {
      return [
        ...getNodeInstrumentations({
          captureLogs: options.captureLogs,
          config: bun ? { "@opentelemetry/instrumentation-undici": { enabled: false } } : {},
        }),
        ...(bun ? [new BunFetchInstrumentation(), new BunServeInstrumentation()] : []),
        ...(options.instrumentations ?? []),
      ];
    },
    options,
    ...(bun ? { resourceDetectors: BUN_RESOURCE_DETECTORS } : {}),
  });

  if (!instrumentations) {
    return;
  }

  if (!bun) {
    registerModuleHooks(getInstrumentedModules(instrumentations));
    registerRejectionHandler();
    warmUpModules({ names: WARM_UP_MODULES, root: process.cwd() });
    return;
  }

  const root = dirname(getBun().main);
  registerBunRejectionHandler();
  warmUpModules({
    names: [
      ...new Set([
        ...WARM_UP_MODULES,
        ...getDeclaredModules({ names: getInstrumentedModules(instrumentations), root }),
      ]),
    ],
    root,
  });
};
