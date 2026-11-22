export class UnsupportedContentEncodingError extends Error {
  constructor(encoding: string) {
    super(`Unsupported content encoding: ${encoding}`);
    this.name = "UnsupportedContentEncodingError";
  }
}
