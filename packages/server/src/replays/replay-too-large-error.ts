import { PayloadError } from "../platform/payload";

export class ReplayTooLargeError extends PayloadError {
  constructor(maxBytes: number) {
    super({
      reason: "too_large",
      message: `Replay segment exceeds ${maxBytes} bytes once decompressed`,
    });
  }
}
