import type { BrowserClient } from "../client";

export const instrumentErrors = (client: BrowserClient): void => {
  addEventListener("error", (event) => {
    const error: unknown = event.error;

    if (error !== null && error !== undefined) {
      client.captureException(error, { handled: false });
    }
  });
  addEventListener("unhandledrejection", (event) => {
    client.captureException(event.reason, { handled: false });
  });
};
