export class BodyTooLargeError extends Error {
  constructor(limit: number) {
    super(`Body exceeds ${limit} bytes after decompression`);
    this.name = "BodyTooLargeError";
  }
}
