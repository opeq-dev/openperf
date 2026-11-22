import { setTimeout } from "node:timers/promises";

import { EXIT_FLUSH_TIMEOUT_MS } from "../../constants";
import type { ServerClient } from "../client";
import {
  DOMAIN_LISTENER_NAME,
  OWN_LISTENER_FLAG,
  SIGNAL_EXIT_EMITTER_KEYS,
  SIGNALS,
} from "./constants";

const countSignalExitListeners = () => {
  return SIGNAL_EXIT_EMITTER_KEYS.reduce((total, [target, key]) => {
    const emitter: unknown = Reflect.get(target, key);
    const count: unknown =
      typeof emitter === "object" && emitter !== null ? Reflect.get(emitter, "count") : 0;
    return total + (typeof count === "number" ? count : 0);
  }, 0);
};

export const registerProcessHandlers = (client: ServerClient): void => {
  const flushBeforeExit = () => Promise.race([client.flush(), setTimeout(EXIT_FLUSH_TIMEOUT_MS)]);

  process.on(
    "uncaughtException",
    Object.assign(
      (error: Error) => {
        client.captureException(error, { handled: false });

        const hasAppHandler = process.listeners("uncaughtException").some((listener) => {
          return (
            listener.name !== DOMAIN_LISTENER_NAME &&
            Reflect.get(listener, OWN_LISTENER_FLAG) !== true
          );
        });

        if (hasAppHandler) {
          void client.flush();
          return;
        }

        console.error(error);
        void flushBeforeExit().finally(() => process.exit(1));
      },
      { [OWN_LISTENER_FLAG]: true },
    ),
  );

  SIGNALS.forEach((signal) => {
    const handleSignal = () => {
      if (process.listenerCount(signal) - countSignalExitListeners() > 1) {
        void client.flush();
        return;
      }

      void flushBeforeExit().finally(() => {
        process.removeListener(signal, handleSignal);
        process.kill(process.pid, signal);
      });
    };

    process.on(signal, handleSignal);
  });

  let deferredAtCount: number | undefined;
  process.on("beforeExit", () => {
    if (deferredAtCount === client.getCapturedCount()) {
      void client.flush();
      return;
    }

    deferredAtCount = client.getCapturedCount();
    setImmediate(() => void client.flush());
  });
};
