import { PayloadError } from "../../../platform/payload";

export class IngestRequestTooLargeError extends PayloadError {
  constructor() {
    super({
      reason: "too_large",
      message: "Telemetry in the request is too large once decoded",
    });
  }
}
