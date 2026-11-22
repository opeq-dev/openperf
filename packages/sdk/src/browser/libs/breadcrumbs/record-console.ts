import { wrapProperty } from "../../../core";
import type { BrowserClient } from "../client";
import { CONSOLE_LEVELS } from "./constants";
import { describeConsoleMessage } from "./describe-console-message";

export const recordConsole = (client: BrowserClient): void => {
  (["error", "log", "warn"] as const).forEach((name) => {
    wrapProperty({
      name,
      target: console,
      wrapper: (original) => {
        return (...args: unknown[]) => {
          client.addBreadcrumb({
            category: "console",
            level: CONSOLE_LEVELS[name],
            message: describeConsoleMessage(args),
          });
          original.apply(console, args);
        };
      },
    });
  });
};
