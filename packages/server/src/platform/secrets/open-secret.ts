import { createDecipheriv } from "node:crypto";

interface OpenSecretParams {
  key: string;
  sealed: string;
}

const AUTH_TAG_BYTES = 16;

export const openSecret = (params: OpenSecretParams): unknown => {
  const [version, iv, payload] = params.sealed.split(".");

  if (version !== "v1" || !iv || !payload) {
    throw new Error("Unsupported secret format");
  }

  const data = Buffer.from(payload, "base64url");
  const decipher = createDecipheriv(
    "aes-256-gcm",
    Buffer.from(params.key, "base64"),
    Buffer.from(iv, "base64url"),
  );

  decipher.setAuthTag(data.subarray(data.length - AUTH_TAG_BYTES));

  return JSON.parse(
    Buffer.concat([
      decipher.update(data.subarray(0, data.length - AUTH_TAG_BYTES)),
      decipher.final(),
    ]).toString("utf8"),
  );
};
