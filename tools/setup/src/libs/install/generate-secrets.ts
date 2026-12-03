import { randomBytes } from "node:crypto";

import type { Secrets } from "../../types";

export const generateSecrets = (): Secrets => {
  return {
    authSecret: randomBytes(32).toString("hex"),
    integrationsKey: randomBytes(32).toString("base64"),
    postgresPassword: randomBytes(24).toString("hex"),
    clickhousePassword: randomBytes(24).toString("hex"),
    storageSecret: randomBytes(24).toString("hex"),
  };
};
