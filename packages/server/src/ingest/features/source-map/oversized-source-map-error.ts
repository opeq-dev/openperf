interface OversizedSourceMapErrorParams {
  maxBytes: number;
  size: number;
}

export class OversizedSourceMapError extends Error {
  constructor({ maxBytes, size }: OversizedSourceMapErrorParams) {
    super(`Source map decodes to about ${size} bytes, over the ${maxBytes} allowed`);
    this.name = "OversizedSourceMapError";
  }
}
