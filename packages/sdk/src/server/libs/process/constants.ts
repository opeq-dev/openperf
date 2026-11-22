export const DOMAIN_LISTENER_NAME = "domainUncaughtExceptionClear";

export const OWN_LISTENER_FLAG = "_errorHandler";

export const SIGNAL_EXIT_EMITTER_KEYS: readonly (readonly [object, PropertyKey])[] = [
  [globalThis, Symbol.for("signal-exit emitter")],
  [process, "__signal_exit_emitter__"],
];

export const SIGNALS: readonly NodeJS.Signals[] = ["SIGINT", "SIGTERM"];
