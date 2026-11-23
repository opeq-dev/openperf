export class ReplayTooLargeError extends Error {
  constructor(readonly maxBytes: number) {
    super(`Replay segment exceeds ${maxBytes} bytes once decompressed`);
    this.name = "ReplayTooLargeError";
  }
}
