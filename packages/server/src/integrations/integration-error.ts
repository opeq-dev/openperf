import type { IntegrationErrorKind } from "./types";

export class IntegrationError extends Error {
  constructor(
    readonly kind: IntegrationErrorKind,
    message: string,
    readonly retryAfterSeconds: null | number = null,
  ) {
    super(message);
    this.name = "IntegrationError";
  }
}
