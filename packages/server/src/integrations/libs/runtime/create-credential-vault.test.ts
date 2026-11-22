import { randomBytes } from "node:crypto";

import { describe, expect, it } from "vite-plus/test";
import { z } from "zod";

import { createCredentialVault } from "./create-credential-vault";

const schema = z.object({ chatId: z.string().min(1) });

const vault = createCredentialVault({ key: randomBytes(32).toString("base64"), schema });

describe("createCredentialVault", () => {
  it("should open the credentials it sealed", () => {
    expect(vault.open(vault.seal({ chatId: "1" }))).toEqual({ chatId: "1" });
  });

  it("should reject credentials sealed with another key", () => {
    const other = createCredentialVault({ key: randomBytes(32).toString("base64"), schema });
    expect(() => vault.open(other.seal({ chatId: "1" }))).toThrow(
      expect.objectContaining({
        kind: "rejected",
        message: "Integration credentials cannot be decrypted",
      }),
    );
  });

  it("should reject credentials that do not match the schema", () => {
    expect(() => vault.open(vault.seal({ chatId: "" }))).toThrow(
      expect.objectContaining({ kind: "rejected", message: "Integration credentials are invalid" }),
    );
  });
});
