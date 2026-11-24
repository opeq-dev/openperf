export const encodeReplayFrames = (payloads: unknown[]) =>
  new Uint8Array(
    payloads.flatMap((payload) => {
      const frame = Bun.gzipSync(new TextEncoder().encode(JSON.stringify(payload)));
      const prefix = new Uint8Array(4);
      new DataView(prefix.buffer).setUint32(0, frame.byteLength);

      return [...prefix, ...frame];
    }),
  );
