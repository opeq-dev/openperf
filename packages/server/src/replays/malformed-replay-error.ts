import { PayloadError } from "../platform/payload";

export class MalformedReplayError extends PayloadError {
  constructor(message: string, options?: ErrorOptions) {
    super({ reason: "malformed", message, cause: options?.cause });
  }
}
