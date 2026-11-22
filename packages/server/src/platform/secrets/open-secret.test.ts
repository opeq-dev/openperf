import { randomBytes } from "node:crypto";

import { describe, expect, it } from "vite-plus/test";

import { openSecret } from "./open-secret";
import { sealSecret } from "./seal-secret";

const key = randomBytes(32).toString("base64");

const credentials = { webhookUrl: "https://hooks.slack.com/services/T/B/x" };

describe("openSecret", () => {
  it("should open back to the original credentials sealed with the same key", () => {
    expect(openSecret({ key, sealed: sealSecret({ key, value: credentials }) })).toEqual(
      credentials,
    );
  });

  it("should seal the same credentials into a different ciphertext every time", () => {
    expect(sealSecret({ key, value: credentials })).not.toBe(
      sealSecret({ key, value: credentials }),
    );
  });

  it("should refuse to open credentials with a tampered payload", () => {
    const [version, iv, payload = ""] = sealSecret({ key, value: credentials }).split(".");
    const data = Buffer.from(payload, "base64url");
    data.writeUInt8(data.readUInt8(0) ^ 1, 0);
    expect(() =>
      openSecret({ key, sealed: `${version}.${iv}.${data.toString("base64url")}` }),
    ).toThrow(Error);
  });

  it("should refuse to open credentials sealed with another key", () => {
    const sealed = sealSecret({ key, value: credentials });
    expect(() => openSecret({ key: randomBytes(32).toString("base64"), sealed })).toThrow(Error);
  });

  it("should refuse a secret in an unsupported format", () => {
    expect(() => openSecret({ key, sealed: "v2.x.y" })).toThrow("Unsupported secret format");
    expect(() => openSecret({ key, sealed: "v1" })).toThrow("Unsupported secret format");
  });
});
