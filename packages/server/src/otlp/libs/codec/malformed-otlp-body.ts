import { PayloadError } from "../../../platform/payload";

export class MalformedOtlpBodyError extends PayloadError {
  constructor() {
    super({ reason: "malformed", message: "Malformed OTLP payload" });
  }
}
