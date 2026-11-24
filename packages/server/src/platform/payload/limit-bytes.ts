interface LimitBytesParams {
  createError: () => Error;
  maxBytes: number;
  stream: ReadableStream<Uint8Array>;
}

export const limitBytes = async function* ({ createError, maxBytes, stream }: LimitBytesParams) {
  let size = 0;

  for await (const chunk of stream) {
    size += chunk.byteLength;

    if (size > maxBytes) {
      throw createError();
    }

    yield chunk;
  }
};
