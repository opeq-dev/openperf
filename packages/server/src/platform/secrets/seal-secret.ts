import { createCipheriv, randomBytes } from "node:crypto";

interface SealSecretParams {
  key: string;
  value: unknown;
}

export const sealSecret = (params: SealSecretParams) => {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(params.key, "base64"), iv);

  return `v1.${iv.toString("base64url")}.${Buffer.concat([
    cipher.update(JSON.stringify(params.value), "utf8"),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString("base64url")}`;
};
