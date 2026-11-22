import { COMPRESSION_LEVEL } from "../../constants";

interface EncodeEntryParams {
  expiresAt: number;
  value: unknown;
}

export const encodeEntry = async ({ expiresAt, value }: EncodeEntryParams) => {
  const json = Buffer.from(JSON.stringify({ expiresAt, value }));

  return {
    bytes: new Uint8Array(await Bun.zstdCompress(json, { level: COMPRESSION_LEVEL })),
    size: json.byteLength,
  };
};
