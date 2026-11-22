import { ulid } from "ulid";

export const createSlug = (value: string) => {
  const base = value
    .normalize("NFKD")
    .replaceAll(/[\u0300-\u036F]/gu, "")
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, "-")
    .slice(0, 48)
    .replaceAll(/^-+|-+$/gu, "");

  return `${base || "workspace"}-${ulid().slice(-6).toLowerCase()}`;
};
