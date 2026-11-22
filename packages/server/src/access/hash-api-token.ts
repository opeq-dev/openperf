import { createHash } from "node:crypto";

export const hashApiToken = (token: string) => createHash("sha256").update(token).digest("hex");
