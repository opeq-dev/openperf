import type { z } from "zod";

import { openSecret, sealSecret } from "../../../platform/secrets";
import { IntegrationError } from "../../integration-error";
import type { CredentialVault, IntegrationCredentials } from "../../types";

interface CreateCredentialVaultParams<TCredentials> {
  key: string;
  schema: z.ZodType<TCredentials>;
}

const openSealed = (key: string, sealed: string) => {
  try {
    return openSecret({ key, sealed });
  } catch {
    throw new IntegrationError("rejected", "Integration credentials cannot be decrypted");
  }
};

export const createCredentialVault = <TCredentials extends IntegrationCredentials>(
  params: CreateCredentialVaultParams<TCredentials>,
): CredentialVault<TCredentials> => ({
  seal: (credentials) => sealSecret({ key: params.key, value: credentials }),
  open: (sealed) => {
    const parsed = params.schema.safeParse(openSealed(params.key, sealed));

    if (!parsed.success) {
      throw new IntegrationError("rejected", "Integration credentials are invalid");
    }

    return parsed.data;
  },
});
